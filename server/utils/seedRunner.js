const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const User = require('../models/User');
const MarketplaceListing = require('../models/MarketplaceListing');
const StudyMaterial = require('../models/StudyMaterial');
const Event = require('../models/Event');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { seedDatabaseData } = require('./seedData');

const runSeeder = async () => {
  try {
    const isConnected = await connectDB();
    if (!isConnected) {
      console.log('Skipping MongoDB script seeding because database is in fallback mode.');
      process.exit(0);
    }

    console.log('Cleaning existing records...');
    await User.deleteMany();
    await MarketplaceListing.deleteMany();
    await StudyMaterial.deleteMany();
    await Event.deleteMany();
    await Conversation.deleteMany();
    await Message.deleteMany();

    const { allUsers, marketplaceTitles, studyNotesData, eventListings } = await seedDatabaseData();

    console.log(`Seeding ${allUsers.length} users (5 Admins + 45 Students)...`);
    const createdUsers = await User.insertMany(allUsers);
    
    const adminUser = createdUsers.find(u => u.role === 'admin');
    const studentUser = createdUsers.find(u => u.role === 'student');

    console.log(`Seeding ${marketplaceTitles.length} marketplace listings...`);
    const listingsToInsert = marketplaceTitles.map((item, idx) => ({
      ...item,
      description: `Premium grade ${item.title}. Perfect for university coursework and project build. Barely used!`,
      seller: createdUsers[idx % createdUsers.length]._id,
      images: [item.img],
      status: 'Available',
    }));
    await MarketplaceListing.insertMany(listingsToInsert);

    console.log(`Seeding ${studyNotesData.length} study materials with AI Study Kits...`);
    const studyMaterialsToInsert = studyNotesData.map((note, idx) => ({
      ...note,
      description: `Comprehensive lecture notes, problem sets, and key takeaways for ${note.subject}.`,
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'PDF',
      downloads: Math.floor(Math.random() * 45) + 5,
      uploadedBy: createdUsers[idx % createdUsers.length]._id,
    }));
    await StudyMaterial.insertMany(studyMaterialsToInsert);

    console.log(`Seeding ${eventListings.length} campus events...`);
    const eventsToInsert = eventListings.map((evt, idx) => ({
      ...evt,
      organizer: adminUser._id,
      attendees: [studentUser._id, createdUsers[(idx + 1) % createdUsers.length]._id],
    }));
    await Event.insertMany(eventsToInsert);

    console.log('Creating initial conversations & messages...');
    const conversation = await Conversation.create({
      participants: [studentUser._id, adminUser._id],
      lastMessage: 'Welcome to CampusHub! Let me know if you need help navigating campus resources.',
      lastMessageAt: new Date(),
    });

    await Message.create({
      conversationId: conversation._id,
      sender: adminUser._id,
      recipient: studentUser._id,
      content: 'Welcome to CampusHub! Let me know if you need help navigating campus resources.',
      read: true,
    });

    console.log('✅ Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error with seeding database:', error);
    process.exit(1);
  }
};

runSeeder();
