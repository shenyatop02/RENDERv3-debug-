import db from '../config/database.js';
import bcrypt from 'bcryptjs';

export class User {
  static create(name, username, password) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(`
      INSERT INTO users (name, username, password)
      VALUES (?, ?, ?)
    `);
    return stmt.run(name, username, hashedPassword);
  }

  static findByUsername(username) {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  }

  static findById(id) {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id);
  }

  static verifyPassword(password, hashedPassword) {
    return bcrypt.compareSync(password, hashedPassword);
  }

  static updateOnlineStatus(userId, isOnline) {
    const stmt = db.prepare('UPDATE users SET online = ? WHERE id = ?');
    return stmt.run(isOnline ? 1 : 0, userId);
  }

  static searchByUsername(query, currentUserId) {
    const stmt = db.prepare(`
      SELECT id, name, username, avatar, online
      FROM users
      WHERE username LIKE ? AND id != ?
      ORDER BY username
      LIMIT 20
    `);
    return stmt.all(`${query}%`, currentUserId);
  }

  static updateAvatar(userId, avatarUrl) {
    const stmt = db.prepare('UPDATE users SET avatar = ? WHERE id = ?');
    return stmt.run(avatarUrl, userId);
  }

  static getChatParticipants(userId) {
    const stmt = db.prepare(`
      SELECT DISTINCT u.id, u.name, u.username, u.avatar, u.online
      FROM users u
      INNER JOIN chat_participants cp ON u.id = cp.user_id
      INNER JOIN chat_participants cp2 ON cp.chat_id = cp2.chat_id
      WHERE cp2.user_id = ? AND u.id != ?
    `);
    return stmt.all(userId, userId);
  }
}
