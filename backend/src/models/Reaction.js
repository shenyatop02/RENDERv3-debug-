import db from '../config/database.js';

export class Reaction {
  static add(messageId, userId, emoji) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO reactions (message_id, user_id, emoji)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(messageId, userId, emoji);
    return this.getMessageReactions(messageId);
  }

  static remove(messageId, userId, emoji) {
    const stmt = db.prepare(`
      DELETE FROM reactions
      WHERE message_id = ? AND user_id = ? AND emoji = ?
    `);
    stmt.run(messageId, userId, emoji);
    return this.getMessageReactions(messageId);
  }

  static getMessageReactions(messageId) {
    const stmt = db.prepare(`
      SELECT 
        r.emoji,
        COUNT(*) as count,
        GROUP_CONCAT(r.user_id) as user_ids
      FROM reactions r
      WHERE r.message_id = ?
      GROUP BY r.emoji
    `);
    return stmt.all(messageId);
  }

  static getUserReaction(messageId, userId) {
    const stmt = db.prepare(`
      SELECT emoji FROM reactions
      WHERE message_id = ? AND user_id = ?
    `);
    return stmt.get(messageId, userId);
  }
}
