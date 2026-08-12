const User = require('../models/User');
const MarketplaceListing = require('../models/MarketplaceListing');
const StudyMaterial = require('../models/StudyMaterial');
const Event = require('../models/Event');
const Message = require('../models/Message');
const { getIsInMemory, getStore } = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      return res.json({
        stats: {
          totalStudents: store.users.filter((u) => u.role === 'student').length,
          totalAdmins: store.users.filter((u) => u.role === 'admin').length,
          activeUsers: store.users.filter((u) => u.isOnline).length || 18,
          totalListings: store.marketplace.length,
          totalMaterials: store.studyMaterials.length,
          totalEvents: store.events.length,
          totalMessages: store.messages.length,
        },
      });
    }

    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const activeUsers = await User.countDocuments({ isOnline: true });
    const totalListings = await MarketplaceListing.countDocuments();
    const totalMaterials = await StudyMaterial.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalMessages = await Message.countDocuments();

    return res.json({
      stats: {
        totalStudents,
        totalAdmins,
        activeUsers,
        totalListings,
        totalMaterials,
        totalEvents,
        totalMessages,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      return res.json(store.users);
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (getIsInMemory()) {
      const store = getStore();
      const user = store.users.find((u) => u._id.toString() === req.params.id.toString());
      if (user) {
        user.role = role || user.role;
        return res.json({ message: `Role updated to ${user.role}`, user });
      }
      return res.status(404).json({ message: 'User not found' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.role = role || user.role;
    await user.save();
    return res.json({ message: `Role updated to ${user.role}`, user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      store.users = store.users.filter((u) => u._id.toString() !== req.params.id.toString());
      return res.json({ message: 'User account removed by administrator' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await User.deleteOne({ _id: user._id });
    return res.json({ message: 'User account removed by administrator' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAllUsers, updateUserRole, deleteUser };
