import React from 'react'
import { Box, Avatar, Typography, IconButton } from '@mui/material'
import { Favorite as FavoriteIcon } from '@mui/icons-material'
import './MessageList.css'

export default function MessageList({ messages, onReactionClick, currentUserId, replyTo, onCancelReply, onReply }) {
  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }

  const getSenderAvatar = (message) => {
    return message.sender_avatar || null
  }

  const getSenderName = (message) => {
    return message.sender_name || message.sender_username
  }

  const renderMessageContent = (message) => {
    if (message.type === 'image') {
      return (
        <Box className="message-image">
          <img src={message.file_url} alt="Изображение" />
        </Box>
      )
    }

    if (message.type === 'video') {
      return (
        <Box className="message-video">
          <video controls>
            <source src={message.file_url} />
          </video>
        </Box>
      )
    }

    return <Typography className="message-text">{message.content}</Typography>
  }

  const renderReactions = (message) => {
    if (!message.reactions || message.reactions.length === 0) return null

    return (
      <Box className="message-reactions">
        {message.reactions.map((reaction, idx) => (
          <Box key={idx} className="reaction-badge">
            <span>{reaction.emoji}</span>
            <span className="reaction-count">{reaction.count}</span>
          </Box>
        ))}
      </Box>
    )
  }

  const renderReply = (message) => {
    if (!message.reply_to) return null

    const replyMessage = messages.find(m => m.id === message.reply_to)
    if (!replyMessage) return null

    return (
      <Box className="message-reply">
        <Typography variant="caption" className="reply-author">
          {replyMessage.sender_username}
        </Typography>
        <Typography variant="caption" className="reply-content">
          {replyMessage.type === 'image' ? '📷 Фото' : 
           replyMessage.type === 'video' ? '🎥 Видео' : 
           replyMessage.content}
        </Typography>
      </Box>
    )
  }

  return (
    <Box className="message-list">
      {replyTo && (
        <Box className="reply-preview">
          <Typography variant="caption">Ответ на:</Typography>
          <Typography variant="body2">
            {replyTo.type === 'image' ? '📷 Фото' : 
             replyTo.type === 'video' ? '🎥 Видео' : 
             replyTo.content}
          </Typography>
          <IconButton size="small" onClick={onCancelReply}>✕</IconButton>
        </Box>
      )}

      {messages.length === 0 && (
        <Box className="no-messages">
          <Typography>Нет сообщений. Начните диалог!</Typography>
        </Box>
      )}

      {messages.map((message) => {
        const isOwn = message.sender_id === currentUserId

        return (
          <Box
            key={message.id}
            className={`message-wrapper ${isOwn ? 'own' : ''}`}
          >
            <Box
              className="message"
              onContextMenu={(e) => onReactionClick(e, message)}
            >
              {!isOwn && (
                <Avatar src={getSenderAvatar(message)} className="message-avatar">
                  {getSenderName(message)[0]?.toUpperCase()}
                </Avatar>
              )}
              
              <Box className="message-content">
                {!isOwn && (
                  <Typography variant="caption" className="message-author">
                    {getSenderName(message)}
                  </Typography>
                )}
                
                {renderReply(message)}
                {renderMessageContent(message)}
                
                <Box className="message-footer">
                  <Typography variant="caption" className="message-time">
                    {formatTime(message.created_at)}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={(e) => onReactionClick(e, message)}
                    className="reaction-button"
                  >
                    <FavoriteIcon fontSize="small" />
                  </IconButton>
                </Box>

                {renderReactions(message)}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
