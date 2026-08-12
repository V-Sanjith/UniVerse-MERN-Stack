const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { seedDatabaseData } = require('../utils/seedData');

let isInMemoryMode = false;

// ─── PERSISTENT FILE STORAGE FOR SERVERLESS CONTAINERS ───────────────────────
const REG_FILE = path.join(process.env.TMPDIR || '/tmp', 'universe_registered_users_v2.json');

const loadPersistedUsersFromFile = () => {
  try {
    if (fs.existsSync(REG_FILE)) {
      const data = fs.readFileSync(REG_FILE, 'utf8');
      const parsed = JSON.parse(data);
      console.log(`[UniVerse DB]: Loaded ${parsed.length} persisted registered users from disk`);
      return parsed;
    }
  } catch (err) {
    console.warn('[UniVerse DB Persistence]: Failed to load users from file', err.message);
  }
  return [];
};

const savePersistedUsersToFile = (users) => {
  try {
    fs.writeFileSync(REG_FILE, JSON.stringify(users), 'utf8');
  } catch (err) {
    console.warn('[UniVerse DB Persistence]: Failed to save users to file', err.message);
  }
};

let _registeredUsers = loadPersistedUsersFromFile();

// The main operational store
let inMemoryStore = {
  users: [],
  marketplace: [],
  studyMaterials: [],
  events: [],
  conversations: [],
  messages: [],
};

const initInMemoryStore = async () => {
  console.log('[UniVerse Database]: Initializing in-memory database store...');
  
  // Reload latest registered users from file
  _registeredUsers = loadPersistedUsersFromFile();

  const { allUsers, marketplaceTitles, studyNotesData, eventListings } = await seedDatabaseData();

  // Seed demo users
  const seededUsers = allUsers.map((u, i) => ({
    _id: `user_${i + 1}`,
    ...u,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));

  // Registered users always take precedence over seeded users with same email
  const registeredEmails = new Set(_registeredUsers.map((u) => u.email.toLowerCase()));
  const filteredSeed = seededUsers.filter((u) => !registeredEmails.has(u.email.toLowerCase()));

  const studentHeadshots = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop&q=80',
  ];

  inMemoryStore.users = [..._registeredUsers, ...filteredSeed].map((u, idx) => {
    if (!u.avatar || u.avatar.includes('dicebear') || u.avatar.includes('avataaars')) {
      u.avatar = studentHeadshots[idx % studentHeadshots.length];
    }
    return u;
  });

  const adminUser = inMemoryStore.users.find((u) => u.role === 'admin') || inMemoryStore.users[0];
  const studentUser = inMemoryStore.users.find((u) => u.role === 'student') || inMemoryStore.users[1];

  inMemoryStore.marketplace = marketplaceTitles.map((item, i) => ({
    _id: `mkt_${i + 1}`,
    ...item,
    description: `Premium grade ${item.title}. Perfect for university coursework and projects.`,
    seller: inMemoryStore.users[i % inMemoryStore.users.length],
    images: [item.img],
    status: 'Available',
    createdAt: new Date(),
  }));

  inMemoryStore.studyMaterials = studyNotesData.map((note, i) => ({
    _id: `note_${i + 1}`,
    ...note,
    description: `Comprehensive lecture notes and exam study guide for ${note.subject}.`,
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    fileType: 'PDF',
    downloads: Math.floor(Math.random() * 45) + 5,
    uploadedBy: inMemoryStore.users[i % inMemoryStore.users.length],
    createdAt: new Date(),
  }));

  inMemoryStore.events = eventListings.map((evt, i) => ({
    _id: `evt_${i + 1}`,
    ...evt,
    organizer: adminUser,
    attendees: [studentUser],
    createdAt: new Date(),
  }));

  inMemoryStore.conversations = [
    {
      _id: 'conv_1',
      participants: [studentUser, adminUser],
      lastMessage: 'Welcome to UniVerse! Let me know if you need any assistance.',
      lastMessageAt: new Date(),
    },
  ];
  inMemoryStore.messages = [
    {
      _id: 'msg_1',
      conversationId: 'conv_1',
      sender: adminUser,
      recipient: studentUser,
      content: 'Welcome to UniVerse! Let me know if you need any assistance.',
      createdAt: new Date(),
    },
  ];
};

const connectDB = async () => {
  mongoose.set('bufferCommands', false);

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/universe', {
      serverSelectionTimeoutMS: 1500,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
    isInMemoryMode = false;
    return true;
  } catch (error) {
    console.warn(`[UniVerse Database]: Operating in In-Memory Mode with persistent file storage.`);
    isInMemoryMode = true;
    await initInMemoryStore();
    return false;
  }
};

const getStore = () => {
  // Ensure disk persistence sync
  const freshPersisted = loadPersistedUsersFromFile();
  if (freshPersisted.length > 0) {
    const existingEmails = new Set(inMemoryStore.users.map((u) => u.email.toLowerCase()));
    for (const u of freshPersisted) {
      if (!existingEmails.has(u.email.toLowerCase())) {
        inMemoryStore.users.unshift(u);
      }
    }
  }
  return inMemoryStore;
};

const getIsInMemory = () => isInMemoryMode;

const persistRegisteredUser = (userObj) => {
  _registeredUsers = _registeredUsers.filter(
    (u) => u.email.toLowerCase() !== userObj.email.toLowerCase()
  );
  _registeredUsers.unshift(userObj);
  savePersistedUsersToFile(_registeredUsers);

  const existsInStore = inMemoryStore.users.some(
    (u) => u.email.toLowerCase() === userObj.email.toLowerCase()
  );
  if (!existsInStore) {
    inMemoryStore.users.unshift(userObj);
  }
};

let _readyPromise = null;
const ensureReady = () => {
  if (_readyPromise) return _readyPromise;
  if (isInMemoryMode && inMemoryStore.users.length > 0) return Promise.resolve();
  _readyPromise = connectDB();
  return _readyPromise;
};

module.exports = connectDB;
module.exports.getStore = getStore;
module.exports.getIsInMemory = getIsInMemory;
module.exports.persistRegisteredUser = persistRegisteredUser;
module.exports.ensureReady = ensureReady;
