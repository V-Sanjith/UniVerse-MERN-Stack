const StudyMaterial = require('../models/StudyMaterial');
const { generateAIStudyKit } = require('../utils/aiHelper');
const { getIsInMemory, getStore } = require('../config/db');

const getMaterials = async (req, res) => {
  try {
    const { search, category, subject, semester, page = 1, limit = 12 } = req.query;

    if (getIsInMemory()) {
      const store = getStore();
      let list = [...store.studyMaterials];

      if (search) {
        const regex = new RegExp(search, 'i');
        list = list.filter((item) => regex.test(item.title) || regex.test(item.subject) || regex.test(item.description));
      }

      if (category && category !== 'All') {
        list = list.filter((item) => item.category === category);
      }

      if (semester && semester !== 'All') {
        list = list.filter((item) => item.semester === semester);
      }

      const total = list.length;
      const startIndex = (page - 1) * limit;
      const paginated = list.slice(startIndex, startIndex + Number(limit));

      return res.json({
        materials: paginated,
        page: Number(page),
        pages: Math.ceil(total / limit),
        total,
      });
    }

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (semester && semester !== 'All') {
      query.semester = semester;
    }

    const count = await StudyMaterial.countDocuments(query);
    const materials = await StudyMaterial.find(query)
      .populate('uploadedBy', 'fullName avatar department year email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return res.json({
      materials,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMaterialById = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const material = store.studyMaterials.find((item) => item._id.toString() === req.params.id.toString());
      if (!material) return res.status(404).json({ message: 'Study material not found' });
      return res.json(material);
    }

    const material = await StudyMaterial.findById(req.params.id).populate('uploadedBy', 'fullName avatar department year email');
    if (!material) {
      return res.status(404).json({ message: 'Study material not found' });
    }
    return res.json(material);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createMaterial = async (req, res) => {
  try {
    const { title, description, category, subject, semester, fileUrl } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ message: 'Please provide title and subject' });
    }

    const aiContent = generateAIStudyKit(title, subject, description || title);

    if (getIsInMemory()) {
      const store = getStore();
      const newNote = {
        _id: `note_${Date.now()}`,
        title,
        description: description || `Comprehensive notes for ${subject}`,
        category: category || 'Notes',
        subject,
        semester: semester || 'Semester 1',
        fileUrl: fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'PDF',
        downloads: 0,
        uploadedBy: req.user,
        aiContent,
        createdAt: new Date(),
      };
      store.studyMaterials.unshift(newNote);
      return res.status(201).json(newNote);
    }

    const material = await StudyMaterial.create({
      title,
      description: description || `Comprehensive notes for ${subject}`,
      category: category || 'Notes',
      subject,
      semester: semester || 'Semester 1',
      fileUrl: fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'PDF',
      uploadedBy: req.user._id,
      aiContent,
    });

    const populated = await StudyMaterial.findById(material._id).populate('uploadedBy', 'fullName avatar department year email');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const incrementDownloads = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const note = store.studyMaterials.find((item) => item._id.toString() === req.params.id.toString());
      if (note) {
        note.downloads += 1;
        return res.json({ downloads: note.downloads });
      }
      return res.json({ downloads: 1 });
    }

    const material = await StudyMaterial.findById(req.params.id);
    if (material) {
      material.downloads += 1;
      await material.save();
      return res.json({ downloads: material.downloads });
    }
    return res.status(404).json({ message: 'Material not found' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteMaterial = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      store.studyMaterials = store.studyMaterials.filter((item) => item._id.toString() !== req.params.id.toString());
      return res.json({ message: 'Material deleted successfully' });
    }

    await StudyMaterial.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getMaterials, getMaterialById, createMaterial, incrementDownloads, deleteMaterial };
