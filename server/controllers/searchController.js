const User = require('../models/User');
const MarketplaceListing = require('../models/MarketplaceListing');
const StudyMaterial = require('../models/StudyMaterial');
const Event = require('../models/Event');
const { getIsInMemory, getStore } = require('../config/db');

const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.json({ students: [], marketplace: [], studyMaterials: [], events: [] });
    }

    const regex = new RegExp(q, 'i');

    if (getIsInMemory()) {
      const store = getStore();
      const students = store.users.filter((u) => regex.test(u.fullName) || regex.test(u.department)).slice(0, 5);
      const marketplace = store.marketplace.filter((m) => regex.test(m.title) || regex.test(m.category)).slice(0, 5);
      const studyMaterials = store.studyMaterials.filter((s) => regex.test(s.title) || regex.test(s.subject)).slice(0, 5);
      const events = store.events.filter((e) => regex.test(e.title) || regex.test(e.location)).slice(0, 5);

      return res.json({ students, marketplace, studyMaterials, events });
    }

    const [students, marketplace, studyMaterials, events] = await Promise.all([
      User.find({ $or: [{ fullName: regex }, { department: regex }, { skills: regex }] })
        .select('fullName avatar department year role email')
        .limit(5),
      MarketplaceListing.find({ $or: [{ title: regex }, { description: regex }, { category: regex }] })
        .populate('seller', 'fullName avatar')
        .limit(5),
      StudyMaterial.find({ $or: [{ title: regex }, { subject: regex }, { description: regex }] })
        .populate('uploadedBy', 'fullName avatar')
        .limit(5),
      Event.find({ $or: [{ title: regex }, { description: regex }, { location: regex }] })
        .select('title date location category image')
        .limit(5),
    ]);

    return res.json({
      students,
      marketplace,
      studyMaterials,
      events,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { globalSearch };
