import { User } from '../models/User.js';

export class UserController {
  static async searchUsers(req, res) {
    try {
      const { q } = req.query;
      
      if (!q || q.length < 1) {
        return res.json([]);
      }

      const users = User.searchByUsername(q, req.userId);
      res.json(users);
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({ error: 'Ошибка поиска' });
    }
  }

  static async getProfile(req, res) {
    try {
      const { userId } = req.params;
      const user = User.findById(userId);

      if (!user) {
        return res.status(404).json({ error: 'Пользователь не найден' });
      }

      res.json({
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        online: user.online
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Ошибка получения профиля' });
    }
  }

  static async getChatParticipants(req, res) {
    try {
      const users = User.getChatParticipants(req.userId);
      res.json(users);
    } catch (error) {
      console.error('Get chat participants error:', error);
      res.status(500).json({ error: 'Ошибка получения контактов' });
    }
  }

  static async updateAvatar(req, res) {
    try {
      const { avatarUrl } = req.body;
      
      if (!avatarUrl) {
        return res.status(400).json({ error: 'URL аватара обязателен' });
      }

      User.updateAvatar(req.userId, avatarUrl);
      const user = User.findById(req.userId);
      
      res.json({
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar
      });
    } catch (error) {
      console.error('Update avatar error:', error);
      res.status(500).json({ error: 'Ошибка обновления аватара' });
    }
  }
}
