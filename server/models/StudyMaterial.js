const mongoose = require('mongoose');

const studyMaterialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Notes', 'PDFs', 'Assignments', 'Previous Papers', 'Lab Manuals'],
      default: 'Notes',
    },
    subject: { type: String, required: true, trim: true },
    semester: { type: String, required: true, default: 'Semester 1' },
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: 'PDF' },
    downloads: { type: Number, default: 0 },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    aiContent: {
      summary: { type: String, default: '' },
      importantTopics: [{ type: String }],
      flashcards: [
        {
          question: String,
          answer: String,
        },
      ],
      quiz: [
        {
          question: String,
          options: [String],
          correctIndex: Number,
          explanation: String,
        },
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudyMaterial', studyMaterialSchema);
