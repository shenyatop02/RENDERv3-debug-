import React, { useState, useEffect } from 'react'
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Typography,
  Badge,
  TextField,
  InputAdornment
} from '@mui/material'
import {
  Search as SearchIcon,
  Add as AddIcon,
  Logout as LogoutIcon,
  Chat as ChatIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import './Sidebar.css'

export default function Sidebar({ open, onClose, onChatSelect, selectedChat, chats, setChats, onSearchOpen, onCreateChannelOpen }) {
  const { user, logout } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && user) {
      fetchChats()
    }
  }, [open, user])

  const fetchChats = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/chats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setChats(response.data)
    } catch (error) {
      console.error('Failed to fetch chats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    onClose()
  }

  const getChatAvatar = (chat) => {
    if (chat.type === 'private' && chat.recipient) {
      return chat.recipient.avatar || null
    }
    return chat.avatar || null
  }

  const getChatName = (chat) => {
    if (chat.type === 'private' && chat.recipient) {
      return chat.recipient.name || chat.recipient.username
    }
    return chat.name || 'Новый чат'
  }

  const getChatSubtitle = (chat) => {
    if (chat.type === 'private' && chat.recipient) {
      return `@${chat.recipient.username}`
    }
    return `Канал • ${chat.participants?.length || 0} участников`
  }

  const getLastMessage = (chat) => {
    if (!chat.last_message) return 'Нет сообщений'
    
    if (chat.last_message_type === 'image') return '📷 Фото'
    if (chat.last_message_type === 'video') return '🎥 Видео'
    
    return chat.last_message
  }

  const filteredChats = chats.filter(chat => {
    const name = getChatName(chat).toLowerCase()
    return name.includes(searchQuery.toLowerCase())
  })

  return (
    <Box className={`sidebar ${open ? 'open' : ''}`}>
      <Box className="sidebar-header">
        <Box className="sidebar-header-top">
          <IconButton onClick={onClose} className="back-button" sx={{ display: { xs: 'flex', md: 'none' } }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" className="sidebar-title">
            RENDER
          </Typography>
        </Box>
        
        <Box className="user-info">
          <Avatar src={user?.avatar} className="user-avatar">
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box className="user-details">
            <Typography variant="subtitle1" className="user-name">
              {user?.name}
            </Typography>
            <Typography variant="caption" className="user-username">
              @{user?.username}
            </Typography>
          </Box>
          <IconButton onClick={handleLogout} className="logout-button">
            <LogoutIcon />
          </IconButton>
        </Box>
      </Box>

      <Box className="sidebar-actions">
        <IconButton onClick={onSearchOpen} className="action-button">
          <SearchIcon />
        </IconButton>
        <IconButton onClick={onCreateChannelOpen} className="action-button">
          <AddIcon />
        </IconButton>
      </Box>

      <TextField
        fullWidth
        placeholder="Поиск чатов..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="search-input"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <List className="chat-list">
        {loading ? (
          <Typography className="loading-text">Загрузка чатов...</Typography>
        ) : filteredChats.length === 0 ? (
          <Typography className="empty-text">
            {searchQuery ? 'Чаты не найдены' : 'Нет чатов. Найдите пользователя!'}
          </Typography>
        ) : (
          filteredChats.map((chat) => (
            <ListItem
              key={chat.id}
              button
              onClick={() => onChatSelect(chat)}
              selected={selectedChat?.id === chat.id}
              className="chat-item"
            >
              <ListItemAvatar>
                <Badge
                  overlap="circular"
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  variant="dot"
                  className={`online-badge ${chat.type === 'private' && chat.recipient?.online ? 'online' : ''}`}
                >
                  <Avatar src={getChatAvatar(chat)} className="chat-avatar">
                    {getChatName(chat)[0]?.toUpperCase()}
                  </Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={getChatName(chat)}
                secondary={getLastMessage(chat)}
                className="chat-text"
                primaryTypographyProps={{
                  className: 'chat-name'
                }}
                secondaryTypographyProps={{
                  className: 'chat-last-message'
                }}
              />
            </ListItem>
          ))
        )}
      </List>
    </Box>
  )
}
