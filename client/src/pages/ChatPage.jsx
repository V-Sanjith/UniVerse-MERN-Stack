import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Send, Image, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export const ChatPage = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const location = useLocation();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const handledTargetRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const fallbackAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    const targetUserId = location.state?.targetUserId;
    if (targetUserId && handledTargetRef.current !== targetUserId && !loading) {
      handledTargetRef.current = targetUserId;
      handleSelectPeerById(targetUserId);
    }
  }, [location.state, conversations, loading]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      if (activeConv && (msg.conversationId === activeConv._id || msg.conversationId?.toString() === activeConv._id?.toString())) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
      fetchConversations();
    };

    const handleUserTyping = ({ userId, isTyping: typingStatus }) => {
      if (activeConv && activeConv.otherUser?._id === userId) {
        setIsTyping(typingStatus);
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleUserTyping);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleUserTyping);
    };
  }, [socket, activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      const formatted = res.data.map((c) => {
        const otherUser = c.participants.find(
          (p) => (typeof p === 'object' ? p._id?.toString() : p.toString()) !== user?._id?.toString()
        ) || c.participants[0];
        return { ...c, otherUser };
      });

      setConversations(formatted);

      if (formatted.length > 0 && !activeConv && !location.state?.targetUserId) {
        selectConversation(formatted[0]);
      }
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPeerById = async (targetUserId) => {
    if (!targetUserId || !user?._id) return;
    if (targetUserId.toString() === user._id.toString()) return;

    const existing = conversations.find(
      (c) => (c.otherUser?._id || c.otherUser)?.toString() === targetUserId.toString()
    );

    if (existing) {
      selectConversation(existing);
    } else {
      try {
        await api.post('/chat/send', {
          recipientId: targetUserId,
          content: "Hi! Let's connect on UniVerse.",
        });
        const freshConvs = await api.get('/chat/conversations');
        const formatted = freshConvs.data.map((c) => {
          const otherUser = c.participants.find(
            (p) => (typeof p === 'object' ? p._id?.toString() : p.toString()) !== user?._id?.toString()
          ) || c.participants[0];
          return { ...c, otherUser };
        });
        setConversations(formatted);
        const newlyCreated = formatted.find(
          (c) => (c.otherUser?._id || c.otherUser)?.toString() === targetUserId.toString()
        );
        if (newlyCreated) {
          selectConversation(newlyCreated);
        }
      } catch (err) {
        console.error('Error initiating chat with peer:', err);
      }
    }
  };

  const selectConversation = async (conv) => {
    setActiveConv(conv);
    if (socket) {
      socket.emit('join_conversation', conv._id);
    }
    try {
      const res = await api.get(`/chat/messages/${conv._id}`);
      setMessages(res.data || []);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  const handleSendMessage = async (e, textToSend = null, customMedia = null) => {
    if (e) e.preventDefault();
    const content = textToSend || inputMsg;
    const sendMedia = customMedia || mediaUrl;

    if ((!content.trim() && !sendMedia) || !activeConv) return;

    setInputMsg('');
    setMediaUrl('');
    setShowMediaInput(false);

    try {
      const res = await api.post('/chat/send', {
        recipientId: activeConv.otherUser._id,
        content,
        mediaUrl: sendMedia,
        mediaType: sendMedia ? 'image' : 'none',
      });

      const newMsg = res.data.message;
      setMessages((prev) => {
        if (prev.some((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });

      if (socket) {
        socket.emit('send_message', {
          conversationId: activeConv._id,
          message: newMsg,
          recipientId: activeConv.otherUser._id,
        });
      }
      fetchConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleInputChange = (e) => {
    setInputMsg(e.target.value);
    if (socket && activeConv) {
      socket.emit('typing_start', {
        conversationId: activeConv._id,
        userId: user._id,
        userName: user.fullName,
      });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing_stop', {
          conversationId: activeConv._id,
          userId: user._id,
        });
      }, 2000);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] pb-4 flex flex-col">
      <div className="flex-1 bg-white dark:bg-[#121624] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden flex">
        
        {/* Left Panel: Conversation List */}
        <div className="w-full sm:w-80 md:w-96 border-r border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-500" /> Direct Messages
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-500">
              {conversations.length} Active
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading chats...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No active messages. Connect with peers from Directory!
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = activeConv?._id === conv._id;
                const isOnline = onlineUsers.includes(conv.otherUser?._id);
                return (
                  <div
                    key={conv._id}
                    onClick={() => selectConversation(conv)}
                    className={`flex items-center gap-3 p-4 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-brand-500/10 dark:bg-brand-500/20'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={conv.otherUser?.avatar || fallbackAvatar}
                        onError={(e) => { e.target.src = fallbackAvatar; }}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover border border-slate-700"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-[#121624] rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 truncate">
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {conv.otherUser?.fullName || 'Campus Peer'}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {conv.lastMessage || 'Connected'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Active Chat Feed */}
        {activeConv ? (
          <div className="flex-1 flex flex-col bg-slate-50/50 dark:bg-[#0a0d14]/50">
            {/* Header */}
            <div className="p-4 bg-white dark:bg-[#121624] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={activeConv.otherUser?.avatar || fallbackAvatar}
                    onError={(e) => { e.target.src = fallbackAvatar; }}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                  />
                  {onlineUsers.includes(activeConv.otherUser?._id) && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#121624] rounded-full" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{activeConv.otherUser?.fullName}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {onlineUsers.includes(activeConv.otherUser?._id) ? (
                      <span className="text-emerald-500 font-semibold">● Active Online</span>
                    ) : (
                      `${activeConv.otherUser?.department || 'Student'} • ${activeConv.otherUser?.year || 'UniVerse'}`
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Preset Messages Chips */}
            <div className="px-4 py-2 bg-slate-100/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 flex gap-2 overflow-x-auto">
              <button
                onClick={() => handleSendMessage(null, "Hi! 👋")}
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 text-xs font-semibold text-brand-500 hover:bg-brand-500 hover:text-white border border-slate-200 dark:border-slate-700 transition-all whitespace-nowrap"
              >
                👋 Say Hi
              </button>
              <button
                onClick={() => handleSendMessage(null, "Is this marketplace item still available?")}
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 text-xs font-semibold text-purple-500 hover:bg-purple-500 hover:text-white border border-slate-200 dark:border-slate-700 transition-all whitespace-nowrap"
              >
                🛒 Marketplace Inquiry
              </button>
              <button
                onClick={() => handleSendMessage(null, "Would love to collaborate on a course project!")}
                className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 text-xs font-semibold text-emerald-500 hover:bg-emerald-500 hover:text-white border border-slate-200 dark:border-slate-700 transition-all whitespace-nowrap"
              >
                💡 Project Collaboration
              </button>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((msg) => {
                const isMe = (msg.sender?._id || msg.sender) === user._id;
                return (
                  <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-md p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm space-y-2 ${
                        isMe
                          ? 'bg-brand-600 text-white rounded-br-none'
                          : 'bg-white dark:bg-[#121624] text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-bl-none'
                      }`}
                    >
                      {msg.mediaUrl && (
                        <img
                          src={msg.mediaUrl}
                          alt="Attachment"
                          className="w-full max-h-48 object-cover rounded-xl border border-white/20"
                        />
                      )}
                      {msg.content && <p>{msg.content}</p>}
                      <span className="block text-[10px] text-right opacity-70">
                        {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 animate-pulse flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-500" /> {activeConv.otherUser?.fullName} is typing...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Image URL Input Drawer */}
            {showMediaInput && (
              <div className="p-3 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                <input
                  type="text"
                  placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border rounded-lg text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={(e) => handleSendMessage(e)}
                  className="px-3 py-1.5 bg-brand-600 text-white text-xs font-bold rounded-lg"
                >
                  Send Image
                </button>
              </div>
            )}

            {/* Input Bar */}
            <form onSubmit={(e) => handleSendMessage(e)} className="p-4 bg-white dark:bg-[#121624] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMediaInput(!showMediaInput)}
                className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Attach Image URL"
              >
                <Image className="w-5 h-5 text-brand-500" />
              </button>

              <input
                type="text"
                placeholder="Type your message to peer..."
                value={inputMsg}
                onChange={handleInputChange}
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white"
              />
              
              <button
                type="submit"
                disabled={!inputMsg.trim() && !mediaUrl}
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center gap-1.5 text-sm shadow-md"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
            <MessageSquare className="w-12 h-12 mb-2 text-slate-600" />
            <p className="text-sm font-semibold">Select a peer conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};
