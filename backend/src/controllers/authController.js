import { User } from '../models/User.js';
import jwt from 'jsonwebtoken';
import { config } from '../config/socket.js';

export class AuthController {
  static async register(req, res) {
    try {
      const { name, username, password } = req.body;

      if (!name || !username || !password) {
        return res.status(400).json({ error: 'Все поля обязательны' });
      }

      if (username.length < 3) {
        return res.status(400).json({ error: 'Юзернейм должен быть минимум 3 символа' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Пароль должен быть минимум 6 символов' });
      }

      // Проверяем, существует ли пользователь
      const existingUser = User.findByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: 'Юзернейм уже занят' });
      }

      // Создаем пользователя
      const result = User.create(name, username, password);
      const user = User.findById(result.lastInsertRowid);

      // Создаем JWT токен
      const token = jwt.sign(
        { userId: user.id, username: user.username },
        config.jwtSecret,
        { expiresIn: '30d' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          avatar: user.avatar
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Ошибка при регистрации' });
    }
  }

  static async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: 'Все поля обязательны' });
      }

      // Ищем пользователя
      const user = User.findByUsername(username);
      if (!user) {
        return res.status(401).json({ error: 'Неверный юзернейм или пароль' });
      }

      // Проверяем пароль
      const isValidPassword = User.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Неверный юзернейм или пароль' });
      }

      // Обновляем статус онлайн
      User.updateOnlineStatus(user.id, true);

      // Создаем JWT токен
      const token = jwt.sign(
        { userId: user.id, username: user.username },
        config.jwtSecret,
        { expiresIn: '30d' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          avatar: user.avatar
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Ошибка при входе' });
    }
  }

  static async getMe(req, res) {
    try {
      const user = User.findById(req.userId);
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
      console.error('Get me error:', error);
      res.status(500).json({ error: 'Ошибка получения данных' });
    }
  }
}
