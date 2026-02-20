import { Chat } from '../models/Chat.js';
import { Message } from '../models/Message.js';

export class ChatController {
  static async getChats(req, res) {
    try {
      const chats = Chat.getUserChats(req.userId);
      
      // Добавляем информацию о получателе для личных чатов
      const enrichedChats = chats.map(chat => {
        if (chat.type === 'private') {
          const recipient = Chat.getPrivateChatRecipient(chat.id, req.userId);
          return {
            ...chat,
            recipient: recipient || null
          };
        }
        return chat;
      });

      res.json(enrichedChats);
    } catch (error) {
      console.error('Get chats error:', error);
      res.status(500).json({ error: 'Ошибка получения чатов' });
    }
  }

  static async getChat(req, res) {
    try {
      const { chatId } = req.params;
      const chat = Chat.getChatById(chatId);
      
      if (!chat) {
        return res.status(404).json({ error: 'Чат не найден' });
      }

      // Проверяем, является ли пользователь участником
      const participants = Chat.getChatParticipants(chatId);
      const isParticipant = participants.some(p => p.id === req.userId);
      
      if (!isParticipant) {
        return res.status(403).json({ error: 'Нет доступа к чату' });
      }

      let enrichedChat = { ...chat, participants };
      
      if (chat.type === 'private') {
        const recipient = Chat.getPrivateChatRecipient(chatId, req.userId);
        enrichedChat.recipient = recipient || null;
      }

      res.json(enrichedChat);
    } catch (error) {
      console.error('Get chat error:', error);
      res.status(500).json({ error: 'Ошибка получения чата' });
    }
  }

  static async getMessages(req, res) {
    try {
      const { chatId } = req.params;
      const { limit = 50, offset = 0 } = req.query;

      // Проверяем доступ к чату
      const participants = Chat.getChatParticipants(chatId);
      const isParticipant = participants.some(p => p.id === req.userId);
      
      if (!isParticipant) {
        return res.status(403).json({ error: 'Нет доступа к чату' });
      }

      const messages = Message.getChatMessages(chatId, parseInt(limit), parseInt(offset));
      res.json(messages.reverse());
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Ошибка получения сообщений' });
    }
  }

  static async createPrivateChat(req, res) {
    try {
      const { userId } = req.body;
      
      if (userId === req.userId) {
        return res.status(400).json({ error: 'Нельзя создать чат с собой' });
      }

      const { chatId, created } = Chat.createPrivateChat(req.userId, userId);
      const chat = Chat.getChatById(chatId);
      const recipient = Chat.getPrivateChatRecipient(chatId, req.userId);

      res.status(created ? 201 : 200).json({
        ...chat,
        recipient
      });
    } catch (error) {
      console.error('Create private chat error:', error);
      res.status(500).json({ error: 'Ошибка создания чата' });
    }
  }

  static async createChannel(req, res) {
    try {
      const { name } = req.body;
      
      if (!name || name.trim().length === 0) {
        return res.status(400).json({ error: 'Название канала обязательно' });
      }

      const chatId = Chat.createChannel(name.trim(), req.userId);
      const chat = Chat.getChatById(chatId);
      const participants = Chat.getChatParticipants(chatId);

      res.status(201).json({
        ...chat,
        participants
      });
    } catch (error) {
      console.error('Create channel error:', error);
      res.status(500).json({ error: 'Ошибка создания канала' });
    }
  }

  static async addParticipant(req, res) {
    try {
      const { chatId } = req.params;
      const { userId } = req.body;

      // Проверяем права админа
      const participants = Chat.getChatParticipants(chatId);
      const currentUser = participants.find(p => p.id === req.userId);
      
      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ error: 'Только админы могут добавлять участников' });
      }

      Chat.addParticipant(chatId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Add participant error:', error);
      res.status(500).json({ error: 'Ошибка добавления участника' });
    }
  }
}
