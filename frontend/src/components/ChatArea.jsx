import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Avatar,
  Menu,
  MenuItem
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  MoreVert as MoreVertIcon,
  Favorite as FavoriteIcon,
  ThumbUp as ThumbUpIcon,
  EmojiEmotions as EmojiEmotionsIcon
} from '@mui/icons-material'
import { useSocket } from '../context/SocketContext'
import axios from 'axios'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import './ChatArea.css'

const EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🔥', '🎉', '👎']

export default function ChatArea({ chat, onBack }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [typingUsers, setTypingUsers] = useState([])
  const [chatDetails, setChatDetails] = useState(null)
  const [reactionMenu, setReactionMenu] = useState(null)
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [replyTo, setReplyTo] = useState(null)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const { socket } = useSocket()

  useEffect(() => {
    if (chat && socket) {
      loadMessages()
      loadChatDetails()
      
      socket.emit('chat:join', { chatId: chat.id })

      socket.on('message:new', handleNewMessage)
      socket.on('typing:start', handleTypingStart)
      socket.on('typing:stop', handleTypingStop)
      socket.on('reaction:update', handleReactionUpdate)

      return () => {
        socket.emit('chat:leave', { chatId: chat.id })
        socket.off('message:new', handleNewMessage)
        socket.off('typing:start', handleTypingStart)
        socket.off('typing:stop', handleTypingStop)
        socket.off('reaction:update', handleReactionUpdate)
      }
    }
  }, [chat, socket])

  useEffect(() => {
    scrollToBottom()
  }, [messages, typingUsers])

  const loadMessages = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/chats/${chat.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setMessages(response.data.messages)
      setChatDetails(response.data)
    } catch (error) {
      console.error('Failed to load messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadChatDetails = async () => {
    try {
      const response = await axios.get(`/api/chats/${chat.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setChatDetails(response.data)
    } catch (error) {
      console.error('Failed to load chat details:', error)
    }
  }

  const handleNewMessage = (message) => {
    setMessages(prev => [...prev, message])
  }

  const handleTypingStart = ({ chatId, userId, username }) => {
    if (chatId === chat.id) {
      setTypingUsers(prev => {
        if (!prev.find(u => u.userId === userId)) {
          return [...prev, { userId, username }]
        }
        return prev
      })
    }
  }

  const handleTypingStop = ({ chatId, userId }) => {
    if (chatId === chat.id) {
      setTypingUsers(prev => prev.filter(u => u.userId !== userId))
    }
  }

  const handleReactionUpdate = ({ messageId, reactions }) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        return { ...msg, reactions }
      }
      return msg
    }))
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (content, type = 'text', fileUrl = null) => {
    try {
      socket.emit('message:send', {
        chatId: chat.id,
        content,
        type,
        fileUrl,
        replyTo: replyTo?.id
      })
      setReplyTo(null)
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing:start', { chatId: chat.id })
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing:stop', { chatId: chat.id })
      }, 2000)
    }
  }

  const handleReactionClick = (event, message) => {
    setSelectedMessage(message)
    setReactionMenu(event.currentTarget)
  }

  const handleReactionSelect = (emoji) => {
    if (socket) {
      socket.emit('reaction:add', {
        messageId: selectedMessage.id,
        emoji
      })
    }
    setReactionMenu(null)
  }

  const getChatTitle = () => {
    if (chat.type === 'private') {
      return chat.recipient?.name || chat.recipient?.username || 'Чат'
    }
    return chat.name || 'Канал'
  }

  const getChatSubtitle = () => {
    if (chat.type === 'private') {
      return chat.recipient?.online ? 'В сети' : 'Не в сети'
    }
    return `${chatDetails?.participants?.length || 0} участников`
  }

  return (
    <Box className="chat-area">
      <Box className="chat-header">
        <Box className="chat-header-left">
          <IconButton onClick={onBack} className="back-button">
            <ArrowBackIcon />
          </IconButton>
          <Avatar src={chat.avatar || chat.recipient?.avatar} className="chat-avatar">
            {getChatTitle()[0]?.toUpperCase()}
          </Avatar>
          <Box className="chat-info">
            <Typography variant="h6" className="chat-title">
              {getChatTitle()}
            </Typography>
            <Typography variant="caption" className="chat-subtitle">
              {typingUsers.length > 0
                ? `${typingUsers.map(u => u.username).join(', ')} печатает...`
                : getChatSubtitle()
              }
            </Typography>
          </Box>
        </Box>
        <IconButton>
          <MoreVertIcon />
        </IconButton>
      </Box>

      <Box className="messages-container">
        {loading ? (
          <Box className="loading-state">Загрузка сообщений...</Box>
        ) : (
          <>
            <MessageList
              messages={messages}
              onReactionClick={handleReactionClick}
              currentUserId={parseInt(localStorage.getItem('userId'))}
              replyTo={replyTo}
              onCancelReply={() => setReplyTo(null)}
              onReply={(message) => setReplyTo(message)}
            />
            <div ref={messagesEndRef} />
          </>
        )}
      </Box>

      <MessageInput
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />

      <Menu
        anchorEl={reactionMenu}
        open={Boolean(reactionMenu)}
        onClose={() => setReactionMenu(null)}
        className="reaction-menu"
      >
        <Box className="emoji-picker">
          {EMOJIS.map(emoji => (
            <MenuItem
              key={emoji}
              onClick={() => handleReactionSelect(emoji)}
              className="emoji-item"
            >
              {emoji}
            </MenuItem>
          ))}
        </Box>
      </Menu>
    </Box>
  )
}
