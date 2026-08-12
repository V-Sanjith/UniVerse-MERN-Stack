const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { getIsInMemory, getStore } = require('../config/db');

const getConversations = async (req, res) => {
  try {
    if (getIsInMemory()) {
      const store = getStore();
      const myIdStr = req.user._id.toString();

      let myConvs = store.conversations.filter((c) =>
        c.participants.some((p) => (typeof p === 'object' ? p._id.toString() : p.toString()) === myIdStr)
      );

      return res.json(myConvs);
    }

    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'fullName avatar department isOnline lastSeen email')
      .sort({ lastMessageAt: -1 });

    return res.json(conversations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (getIsInMemory()) {
      const store = getStore();
      const msgs = store.messages.filter((m) => m.conversationId.toString() === conversationId.toString());
      return res.json(msgs);
    }

    const messages = await Message.find({ conversationId })
      .populate('sender', 'fullName avatar')
      .sort({ createdAt: 1 });

    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { recipientId, content, mediaUrl, mediaType } = req.body;

    if (!recipientId) {
      return res.status(400).json({ message: 'Recipient is required' });
    }

    if (getIsInMemory()) {
      const store = getStore();
      const myIdStr = req.user._id.toString();
      const recIdStr = recipientId.toString();

      const recipient = store.users.find((u) => u._id.toString() === recIdStr) || {
        _id: recipientId,
        fullName: 'Campus Peer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      };

      // Ensure conversation matches BOTH current user AND recipient
      let conversation = store.conversations.find((c) => {
        const pIds = c.participants.map((p) => (typeof p === 'object' ? p._id.toString() : p.toString()));
        return pIds.includes(myIdStr) && pIds.includes(recIdStr);
      });

      if (!conversation) {
        conversation = {
          _id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          participants: [req.user, recipient],
          lastMessage: content || 'Connected on UniVerse',
          lastMessageAt: new Date(),
        };
        store.conversations.unshift(conversation);
      } else {
        conversation.lastMessage = content || 'Connected on UniVerse';
        conversation.lastMessageAt = new Date();
      }

      const msg = {
        _id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        conversationId: conversation._id,
        sender: req.user,
        recipient,
        content: content || '',
        mediaUrl: mediaUrl || '',
        mediaType: mediaType || 'none',
        createdAt: new Date(),
      };

      store.messages.push(msg);
      return res.status(201).json({ message: msg, conversationId: conversation._id });
    }

    // ── MongoDB path ────────────────────────────────────────────────────────
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, recipientId],
        lastMessage: content || 'Connected on UniVerse',
        lastMessageAt: new Date(),
      });
    } else {
      conversation.lastMessage = content || 'Connected on UniVerse';
      conversation.lastMessageAt = new Date();
      await conversation.save();
    }

    const message = await Message.create({
      conversationId: conversation._id,
      sender: req.user._id,
      recipient: recipientId,
      content: content || '',
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || 'none',
      read: false,
    });

    const populatedMsg = await Message.findById(message._id).populate('sender', 'fullName avatar');

    return res.status(201).json({ message: populatedMsg, conversationId: conversation._id });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getConversations, getMessages, sendMessage };
