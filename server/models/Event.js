const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    category: {
      type: String,
      enum: ['Tech & Hackathons', 'Cultural & Art', 'Sports & Fitness', 'Workshops & Seminars', 'Social & Networking'],
      default: 'Tech & Hackathons',
    },
    image: { type: String, default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80' },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxAttendees: { type: Number, default: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
