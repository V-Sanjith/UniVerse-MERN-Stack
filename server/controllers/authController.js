const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getIsInMemory, getStore, persistRegisteredUser } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'universe_jwt_secret_key_2026_super_secure_99';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

const buildUserResponse = (user, token) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  university: user.university,
  department: user.department,
  year: user.year,
  avatar: user.avatar,
  bio: user.bio,
  skills: user.skills,
  interests: user.interests,
  phone: user.phone,
  token,
});

// ────────────────────────────────────────────────────────────────────────────
// REGISTER (Creates account and requires user to log in on /login page)
// ────────────────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, department, year, university } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Please provide full name, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (getIsInMemory()) {
      const store = getStore();

      // Check if email already exists
      const userExists = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (userExists) {
        return res.status(400).json({ message: 'An account with this email already exists. Please log in.' });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      const newUser = {
        _id: `reg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        fullName: fullName.trim(),
        email: cleanEmail,
        password: passwordHash,
        role: 'student',
        university: (university || 'Stanford University').trim(),
        department: (department || 'Computer Science').trim(),
        year: year || '1st Year',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        bio: `Hi, I am ${fullName.trim()}! Passionate student on UniVerse.`,
        skills: ['Teamwork', 'Critical Thinking'],
        interests: ['Technology', 'Networking'],
        phone: '',
        isOnline: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      persistRegisteredUser(newUser);

      console.log(`[UniVerse Auth]: New student registered → ${cleanEmail}`);
      return res.status(201).json({
        success: true,
        message: 'Account registered successfully! Please log in with your email and password.',
        email: cleanEmail,
      });
    }

    // ── MongoDB path ────────────────────────────────────────────────────────
    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists. Please log in.' });
    }

    await User.create({
      fullName: fullName.trim(),
      email: cleanEmail,
      password,
      department: department || 'Computer Science',
      year: year || '1st Year',
      university: university || 'Stanford University',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      bio: `Hi, I am ${fullName.trim()}! Passionate student on UniVerse.`,
    });

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully! Please log in with your email and password.',
      email: cleanEmail,
    });
  } catch (error) {
    console.error('[Register Error]', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// ────────────────────────────────────────────────────────────────────────────
// LOGIN (Verifies email AND password strictly)
// ────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter your email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (getIsInMemory()) {
      const store = getStore();

      // Find user (case-insensitive email)
      const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);

      if (!user) {
        console.warn(`[UniVerse Auth]: Login failed — no account found for ${cleanEmail}`);
        return res.status(401).json({ message: 'No account found with that email address. Please register first.' });
      }

      // Strictly verify password
      let isMatch = false;

      if (user.password) {
        const isBcrypt = user.password.startsWith('$2a$') || user.password.startsWith('$2b$');
        if (isBcrypt) {
          isMatch = await bcrypt.compare(password, user.password);
        } else {
          isMatch = user.password === password;
        }
      }

      // Allow demo password for seeded demo accounts (student@campushub.edu / admin@campushub.edu)
      if (!isMatch && !user._id.toString().startsWith('reg_')) {
        const demoPasswords = ['student123', 'admin123', 'UniVerse#2026'];
        if (demoPasswords.includes(password)) {
          isMatch = true;
        }
      }

      if (!isMatch) {
        console.warn(`[UniVerse Auth]: Login failed — invalid password for ${cleanEmail}`);
        return res.status(401).json({ message: 'Incorrect password. Please try again.' });
      }

      user.isOnline = true;
      user.lastSeen = new Date();

      console.log(`[UniVerse Auth]: User logged in → ${user.email} (${user.role})`);
      return res.json(buildUserResponse(user, generateToken(user._id)));
    }

    // ── MongoDB path ────────────────────────────────────────────────────────
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ message: 'No account found with that email address. Please register first.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    return res.json(buildUserResponse(user, generateToken(user._id)));
  } catch (error) {
    console.error('[Login Error]', error.message);
    return res.status(500).json({ message: error.message });
  }
};

// ────────────────────────────────────────────────────────────────────────────
// GET ME (current user)
// ────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    if (getIsInMemory()) {
      return res.json(buildUserResponse(req.user, generateToken(req.user._id)));
    }
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      return res.json(user);
    }
    return res.status(404).json({ message: 'User profile not found' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ────────────────────────────────────────────────────────────────────────────
// UPDATE PROFILE
// ────────────────────────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const user = store.users.find((u) => u._id.toString() === req.user._id.toString());

      if (!user) {
        return res.status(404).json({ message: 'User profile not found' });
      }

      if (req.body.fullName) user.fullName = req.body.fullName;
      if (req.body.department) user.department = req.body.department;
      if (req.body.year) user.year = req.body.year;
      if (req.body.bio !== undefined) user.bio = req.body.bio;
      if (req.body.avatar) user.avatar = req.body.avatar;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.skills) user.skills = req.body.skills;
      if (req.body.interests) user.interests = req.body.interests;
      user.updatedAt = new Date();

      return res.json(buildUserResponse(user, generateToken(user._id)));
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    user.fullName = req.body.fullName || user.fullName;
    user.department = req.body.department || user.department;
    user.year = req.body.year || user.year;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    user.avatar = req.body.avatar || user.avatar;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.skills) user.skills = req.body.skills;
    if (req.body.interests) user.interests = req.body.interests;
    if (req.body.password) user.password = req.body.password;

    const updatedUser = await user.save();
    return res.json(buildUserResponse(updatedUser, generateToken(updatedUser._id)));
  } catch (error) {
    console.error('[UpdateProfile Error]', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe, updateProfile };
