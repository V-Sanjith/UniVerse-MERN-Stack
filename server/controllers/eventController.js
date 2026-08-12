const Event = require('../models/Event');
const { getIsInMemory, getStore } = require('../config/db');

const getEvents = async (req, res) => {
  try {
    const { search, category, filter = 'upcoming', page = 1, limit = 12 } = req.query;

    if (getIsInMemory()) {
      const store = getStore();
      let list = [...store.events];

      if (search) {
        const regex = new RegExp(search, 'i');
        list = list.filter((evt) => regex.test(evt.title) || regex.test(evt.description) || regex.test(evt.location));
      }

      if (category && category !== 'All') {
        list = list.filter((evt) => evt.category === category);
      }

      const total = list.length;
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + Number(limit));

      return res.json({
        events: paginated,
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      });
    }

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    const count = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('organizer', 'fullName avatar department email')
      .populate('attendees', 'fullName avatar email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ date: 1 });

    return res.json({
      events,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const event = store.events.find((evt) => evt._id.toString() === req.params.id.toString());
      if (!event) return res.status(404).json({ message: 'Event not found' });
      return res.json(event);
    }

    const event = await Event.findById(req.params.id)
      .populate('organizer', 'fullName avatar department email phone bio')
      .populate('attendees', 'fullName avatar department year email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    return res.json(event);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, image, maxAttendees } = req.body;

    if (!title || !description || !date || !location) {
      return res.status(400).json({ message: 'Please provide title, description, date, and location' });
    }

    if (getIsInMemory()) {
      const store = getStore();
      const newEvt = {
        _id: `evt_${Date.now()}`,
        title,
        description,
        date: new Date(date),
        time: time || '10:00 AM',
        location,
        category: category || 'Tech & Hackathons',
        image: image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
        organizer: req.user,
        maxAttendees: maxAttendees || 100,
        attendees: [req.user],
        createdAt: new Date(),
      };
      store.events.unshift(newEvt);
      return res.status(201).json(newEvt);
    }

    const event = await Event.create({
      title,
      description,
      date: new Date(date),
      time: time || '10:00 AM',
      location,
      category: category || 'Tech & Hackathons',
      image: image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
      organizer: req.user._id,
      maxAttendees: maxAttendees || 100,
      attendees: [req.user._id],
    });

    const populated = await Event.findById(event._id).populate('organizer', 'fullName avatar department email');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const joinLeaveEvent = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const event = store.events.find((evt) => evt._id.toString() === req.params.id.toString());
      if (!event) return res.status(404).json({ message: 'Event not found' });

      const isAttending = event.attendees.some((id) => (typeof id === 'object' ? id._id.toString() : id.toString()) === req.user._id.toString());
      if (isAttending) {
        event.attendees = event.attendees.filter((id) => (typeof id === 'object' ? id._id.toString() : id.toString()) !== req.user._id.toString());
      } else {
        event.attendees.push(req.user);
      }
      return res.json(event);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const isAttending = event.attendees.some(id => id.toString() === req.user._id.toString());

    if (isAttending) {
      event.attendees = event.attendees.filter(id => id.toString() !== req.user._id.toString());
    } else {
      event.attendees.push(req.user._id);
    }

    await event.save();
    const updated = await Event.findById(event._id)
      .populate('organizer', 'fullName avatar department email')
      .populate('attendees', 'fullName avatar email');

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      store.events = store.events.filter((evt) => evt._id.toString() !== req.params.id.toString());
      return res.json({ message: 'Event deleted successfully' });
    }

    await Event.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getEvents, getEventById, createEvent, joinLeaveEvent, deleteEvent };
