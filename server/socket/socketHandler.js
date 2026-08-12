const onlineUsers = new Map(); // userId -> socketId

const initSocketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket Connected]: ${socket.id}`);

    // User connected & authenticated
    socket.on('user_connected', (userId) => {
      if (userId) {
        const idStr = userId.toString();
        onlineUsers.set(idStr, socket.id);
        socket.userId = idStr;
        io.emit('online_users_update', Array.from(onlineUsers.keys()));
      }
    });

    // Join private conversation room
    socket.on('join_conversation', (conversationId) => {
      if (conversationId) {
        socket.join(conversationId.toString());
      }
    });

    // Send Real-Time Direct Message (Broadcast to room excluding sender)
    socket.on('send_message', (data) => {
      if (!data) return;
      const { conversationId, message, recipientId } = data;
      if (!conversationId || !message) return;

      // Broadcast to room excluding the sender to avoid duplicate message insertion
      socket.to(conversationId.toString()).emit('receive_message', message);

      // Direct alert to recipient if connected elsewhere
      if (recipientId) {
        const recipientSocketId = onlineUsers.get(recipientId.toString());
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('new_message_notification', {
            conversationId,
            sender: message.sender,
            content: message.content,
          });
        }
      }
    });

    // Typing Indicators
    socket.on('typing_start', (data) => {
      if (!data || !data.conversationId) return;
      const { conversationId, userId, userName } = data;
      socket.to(conversationId.toString()).emit('user_typing', { userId, userName, isTyping: true });
    });

    socket.on('typing_stop', (data) => {
      if (!data || !data.conversationId) return;
      const { conversationId, userId } = data;
      socket.to(conversationId.toString()).emit('user_typing', { userId, isTyping: false });
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('online_users_update', Array.from(onlineUsers.keys()));
      }
      console.log(`[Socket Disconnected]: ${socket.id}`);
    });
  });
};

module.exports = initSocketHandler;
