import db from '../config/database.js';

export class Chat {
  static createPrivateChat(user1Id, user2Id) {
    // Проверяем, существует ли уже чат между этими пользователями
    const existingStmt = db.prepare(`
      SELECT c.id
      FROM chats c
      INNER JOIN chat_participants cp1 ON c.id = cp1.chat_id
      INNER JOIN chat_participants cp2 ON c.id = cp2.chat_id
      WHERE c.type = 'private'
      AND cp1.user_id = ? AND cp2.user_id = ?
      AND cp1.user_id != cp2.user_id
    `);
    const existing = existingStmt.get(user1Id, user2Id);
    
    if (existing) {
      return { chatId: existing.id, created: false };
    }

    const stmt = db.prepare(`
      INSERT INTO chats (type, created_by)
      VALUES ('private', ?)
    `);
    const result = stmt.run(user1Id);
    const chatId = result.lastInsertRowid;

    // Добавляем участников
    const addParticipant = db.prepare(`
      INSERT INTO chat_participants (chat_id, user_id, role)
      VALUES (?, ?, 'admin')
    `);
    addParticipant.run(chatId, user1Id);
    addParticipant.run(chatId, user2Id);

    return { chatId, created: true };
  }

  static createChannel(name, createdBy, avatar = null) {
    const stmt = db.prepare(`
      INSERT INTO chats (type, name, created_by, avatar)
      VALUES ('channel', ?, ?, ?)
    `);
    const result = stmt.run(name, createdBy, avatar);
    const chatId = result.lastInsertRowid;

    // Создатель становится админом
    const addParticipant = db.prepare(`
      INSERT INTO chat_participants (chat_id, user_id, role)
      VALUES (?, ?, 'admin')
    `);
    addParticipant.run(chatId, createdBy);

    return chatId;
  }

  static getUserChats(userId) {
    const stmt = db.prepare(`
      SELECT 
        c.id,
        c.type,
        c.name,
        c.avatar,
        cp.role,
        MAX(m.created_at) as last_message_time,
        (SELECT content FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT type FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_type,
        (SELECT sender_id FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) as last_sender_id
      FROM chats c
      INNER JOIN chat_participants cp ON c.id = cp.chat_id
      LEFT JOIN messages m ON c.id = m.chat_id
      WHERE cp.user_id = ?
      GROUP BY c.id
      ORDER BY last_message_time DESC
    `);
    return stmt.all(userId);
  }

  static getChatById(chatId) {
    const stmt = db.prepare('SELECT * FROM chats WHERE id = ?');
    return stmt.get(chatId);
  }

  static getChatParticipants(chatId) {
    const stmt = db.prepare(`
      SELECT u.id, u.name, u.username, u.avatar, u.online, cp.role
      FROM users u
      INNER JOIN chat_participants cp ON u.id = cp.user_id
      WHERE cp.chat_id = ?
      ORDER BY u.username
    `);
    return stmt.all(chatId);
  }

  static getPrivateChatRecipient(chatId, currentUserId) {
    const stmt = db.prepare(`
      SELECT u.id, u.name, u.username, u.avatar, u.online
      FROM users u
      INNER JOIN chat_participants cp ON u.id = cp.user_id
      WHERE cp.chat_id = ? AND u.id != ?
    `);
    return stmt.get(chatId, currentUserId);
  }

  static addParticipant(chatId, userId) {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO chat_participants (chat_id, user_id, role)
      VALUES (?, ?, 'member')
    `);
    return stmt.run(chatId, userId);
  }

  static removeParticipant(chatId, userId) {
    const stmt = db.prepare(`
      DELETE FROM chat_participants
      WHERE chat_id = ? AND user_id = ?
    `);
    return stmt.run(chatId, userId);
  }

  static deleteChat(chatId) {
    const stmt = db.prepare('DELETE FROM chats WHERE id = ?');
    return stmt.run(chatId);
  }
}
