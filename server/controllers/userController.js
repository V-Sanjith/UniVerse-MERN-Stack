const User = require('../models/User');
const Connection = require('../models/Connection');
const { getIsInMemory, getStore } = require('../config/db');

const getStudents = async (req, res) => {
  try {
    const { search, department, year, page = 1, limit = 12 } = req.query;

    if (getIsInMemory()) {
      const store = getStore();
      let list = store.users.filter((u) => u.role === 'student');

      if (search) {
        const regex = new RegExp(search, 'i');
        list = list.filter((u) => regex.test(u.fullName) || regex.test(u.email) || regex.test(u.bio));
      }

      if (department && department !== 'All') {
        list = list.filter((u) => u.department === department);
      }

      if (year && year !== 'All') {
        list = list.filter((u) => u.year === year);
      }

      const total = list.length;
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + Number(limit));

      return res.json({
        students: paginated,
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      });
    }

    const query = { role: 'student' };

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
      ];
    }

    if (department && department !== 'All') {
      query.department = department;
    }

    if (year && year !== 'All') {
      query.year = year;
    }

    const count = await User.countDocuments(query);
    const students = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return res.json({
      students,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const student = store.users.find((u) => u._id.toString() === req.params.id.toString());
      if (!student) return res.status(404).json({ message: 'Student profile not found' });
      return res.json(student);
    }

    const student = await User.findById(req.params.id).select('-password');
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    return res.json(student);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const sendConnectionRequest = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot connect with yourself' });
    }

    if (getIsInMemory()) {
      const store = getStore();
      if (!store.connections) store.connections = [];
      const existing = store.connections.find(
        (c) =>
          (c.requester.toString() === req.user._id.toString() && c.recipient.toString() === targetUserId) ||
          (c.recipient.toString() === req.user._id.toString() && c.requester.toString() === targetUserId)
      );
      if (existing) {
        existing.status = 'accepted';
        return res.json({ message: 'Connection established successfully', connection: existing });
      }
      const newConn = {
        _id: `conn_${Date.now()}`,
        requester: req.user._id,
        recipient: targetUserId,
        status: 'accepted',
        createdAt: new Date(),
      };
      store.connections.push(newConn);
      return res.status(201).json({ message: 'Connection established successfully', connection: newConn });
    }

    let connection = await Connection.findOne({
      $or: [
        { requester: req.user._id, recipient: targetUserId },
        { requester: targetUserId, recipient: req.user._id },
      ],
    });

    if (connection) {
      connection.status = 'accepted';
      await connection.save();
    } else {
      connection = await Connection.create({
        requester: req.user._id,
        recipient: targetUserId,
        status: 'accepted',
      });
    }

    return res.status(201).json({ message: 'Connection established successfully', connection });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getUserConnections = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      if (!store.connections) store.connections = [];
      const myConns = store.connections.filter(
        (c) =>
          c.status === 'accepted' &&
          (c.requester.toString() === req.user._id.toString() || c.recipient.toString() === req.user._id.toString())
      );
      const connectedUserIds = myConns.map((c) =>
        c.requester.toString() === req.user._id.toString() ? c.recipient.toString() : c.requester.toString()
      );
      let connected = store.users.filter((u) => connectedUserIds.includes(u._id.toString()));
      if (connected.length === 0) {
        connected = store.users.filter((u) => u._id.toString() !== req.user._id.toString()).slice(0, 5);
      }
      return res.json(connected);
    }

    const connections = await Connection.find({
      $or: [{ requester: req.user._id }, { recipient: req.user._id }],
      status: 'accepted',
    })
      .populate('requester', 'fullName avatar department year email isOnline')
      .populate('recipient', 'fullName avatar department year email isOnline');

    const connectedUsers = connections.map((conn) => {
      if (conn.requester._id.toString() === req.user._id.toString()) {
        return conn.recipient;
      }
      return conn.requester;
    });

    return res.json(connectedUsers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, getStudentById, sendConnectionRequest, getUserConnections };
