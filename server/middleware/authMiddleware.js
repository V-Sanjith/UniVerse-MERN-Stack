const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsInMemory, getStore } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'universe_jwt_secret_key_2026_super_secure_99';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      if (getIsInMemory()) {
        const store = getStore();
        let foundUser = store.users.find((u) => u._id.toString() === decoded.id.toString());

        if (!foundUser) {
          // Token is valid but user is missing from THIS serverless container's memory.
          // Instead of returning 401 (which causes auto-logout), create a stub user
          // so the session survives across Vercel serverless container restarts.
          foundUser = {
            _id: decoded.id,
            fullName: 'UniVerse Student',
            email: 'user@universe.edu',
            role: 'student',
            university: 'Stanford University',
            department: 'Computer Science',
            year: '1st Year',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
            bio: 'Passionate student on UniVerse.',
            skills: ['Teamwork', 'Critical Thinking'],
            interests: ['Technology', 'Networking'],
            phone: '',
            isOnline: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          store.users.push(foundUser);
        }

        req.user = foundUser;
      } else {
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
          return res.status(401).json({ message: 'User account not found' });
        }
      }

      return next();
    } catch (error) {
      console.error('[Auth Middleware Error]', error.message);
      return res.status(401).json({ message: 'Not authorized — token invalid or expired. Please log in again.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized — no access token provided' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied: Admin privileges required' });
};

module.exports = { protect, adminOnly };
