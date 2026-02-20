import jwt from 'jsonwebtoken';
import { config } from '../config/socket.js';

export function authMiddleware(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.userId;
    req.username = decoded.username;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Неверный токен' });
  }
}
