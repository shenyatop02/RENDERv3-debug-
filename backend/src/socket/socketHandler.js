import { Message } from '../models/Message.js';
import { Chat } from '../models/Chat.js';
import { User } from '../models/User.js';
import { Reaction } from '../models/Reaction.js';

export function setupSocket(io) {
  // Хранилище онлайн пользователей
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Пользователь подключается
    socket.on('user:connect', ({ userId, username }) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      socket.username = username;

      // Обновляем статус в БД
      User.updateOnlineStatus(userId, true);

      // Отправляем список онлайн пользователей
      io.emit('users:online', Array.from(onlineUsers.keys()));
    });

    // Присоединение к чату
    socket.on('chat:join', ({ chatId }) => {
      socket.join(`chat:${chatId}`);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    });

    // Покидание чата
    socket.on('chat:leave', ({ chatId }) => {
      socket.leave(`chat:${chatId}`);
      console.log(`User ${socket.userId} left chat ${chatId}`);
    });

    // Отправка сообщения
    socket.on('message:send', async ({ chatId, content, type = 'text', fileUrl = null, replyTo = null }) => {
      try {
        const message = Message.create(chatId, socket.userId, content, type, fileUrl, replyTo);

        // Получаем полные данные сообщения
        const fullMessage = Message.getMessageById(message.id);

        // Отправляем всем участникам чата
        io.to(`chat:${chatId}`).emit('message:new', fullMessage);

        // Отправляем уведомление о новом сообщении в список чатов
        const chat = Chat.getChatById(chatId);
        const participants = Chat.getChatParticipants(chatId);
        
        participants.forEach(participant => {
          const userSocketId = onlineUsers.get(participant.id);
          if (userSocketId) {
            io.to(userSocketId).emit('chat:update', {
              chatId,
              lastMessage: content || type,
              lastMessageType: type,
              lastSender: socket.userId
            });
          }
        });
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Ошибка отправки сообщения' });
      }
    });

    // Печать (typing indicator)
    socket.on('typing:start', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing:start', {
        chatId,
        userId: socket.userId,
        username: socket.username
      });
    });

    socket.on('typing:stop', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing:stop', {
        chatId,
        userId: socket.userId
      });
    });

    // Реакции
    socket.on('reaction:add', async ({ messageId, emoji }) => {
      try {
        const reactions = Reaction.add(messageId, socket.userId, emoji);
        
        // Получаем ID чата
        const message = Message.getMessageById(messageId);
        
        io.to(`chat:${message.chat_id}`).emit('reaction:update', {
          messageId,
          reactions
        });
      } catch (error) {
        console.error('Add reaction error:', error);
      }
    });

    socket.on('reaction:remove', async ({ messageId, emoji }) => {
      try {
        const reactions = Reaction.remove(messageId, socket.userId, emoji);
        
        const message = Message.getMessageById(messageId);
        
        io.to(`chat:${message.chat_id}`).emit('reaction:update', {
          messageId,
          reactions
        });
      } catch (error) {
        console.error('Remove reaction error:', error);
      }
    });

    // Отключение
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        User.updateOnlineStatus(socket.userId, false);
        io.emit('users:online', Array.from(onlineUsers.keys()));
      }
      console.log('User disconnected:', socket.id);
    });
  });
}
