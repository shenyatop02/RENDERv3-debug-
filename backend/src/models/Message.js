import db from '../config/database.js';

export class Message {
  static create(chatId, senderId, content, type = 'text', fileUrl = null, replyTo = null) {
    const stmt = db.prepare(`
      INSERT INTO messages (chat_id, sender_id, content, type, file_url, reply_to)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(chatId, senderId, content, type, fileUrl, replyTo);
    return this.getMessageById(result.lastInsertRowid);
  }

  static getMessageById(messageId) {
    const stmt = db.prepare(`
      SELECT 
        m.*,
        u.name as sender_name,
        u.username as sender_username,
        u.avatar as sender_avatar
      FROM messages m
      INNER JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `);
    return stmt.get(messageId);
  }

  static getChatMessages(chatId, limit = 50, offset = 0) {
    const stmt = db.prepare(`
      SELECT 
        m.*,
        u.name as sender_name,
        u.username as sender_username,
        u.avatar as sender_avatar,
        (SELECT COUNT(*) FROM reactions r WHERE r.message_id = m.id) as reaction_count,
        (SELECT GROUP_CONCAT(r.emoji) FROM reactions r WHERE r.message_id = m.id) as reactions
      FROM messages m
      INNER JOIN users u ON m.sender_id = u.id
      WHERE m.chat_id = ?
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(chatId, limit, offset);
  }

  static deleteMessage(messageId) {
    const stmt = db.prepare('DELETE FROM messages WHERE id = ?');
    return stmt.run(messageId);
  }

  static getMessageReactions(messageId) {
    const stmt = db.prepare(`
      SELECT r.*, u.username, u.name
      FROM reactions r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.message_id = ?
      ORDER BY r.created_at
    `);
    return stmt.all(messageId);
  }
}
