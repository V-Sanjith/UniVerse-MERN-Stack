const mongoose = require('mongoose');
const StudyMaterial = require('../models/StudyMaterial');
const { generateAIStudyKit } = require('../utils/aiHelper');
const { getIsInMemory, getStore } = require('../config/db');

const generateAIAssistantContent = async (req, res) => {
  try {
    const { materialId, title, subject, description } = req.body;

    if (materialId) {
      if (getIsInMemory() || (typeof materialId === 'string' && materialId.startsWith('note_'))) {
        const store = getStore();
        const material = store.studyMaterials.find((m) => m._id.toString() === materialId.toString());
        if (material) {
          if (!material.aiContent || !material.aiContent.summary) {
            material.aiContent = generateAIStudyKit(material.title, material.subject, material.description);
          }
          return res.json(material.aiContent);
        }
      } else if (mongoose.Types.ObjectId.isValid(materialId)) {
        const material = await StudyMaterial.findById(materialId);
        if (material) {
          if (!material.aiContent || !material.aiContent.summary) {
            material.aiContent = generateAIStudyKit(material.title, material.subject, material.description);
            await material.save();
          }
          return res.json(material.aiContent);
        }
      }
    }

    if (!title || !subject) {
      return res.status(400).json({ message: 'Please provide note title and subject for AI analysis' });
    }

    const aiKit = generateAIStudyKit(title, subject, description || title);
    return res.json(aiKit);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { generateAIAssistantContent };
