import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Typography,
  Box,
  Badge
} from '@mui/material'
import {
  Search as SearchIcon,
  Close as CloseIcon,
  Chat as ChatIcon
} from '@mui/icons-material'
import axios from 'axios'
import './SearchModal.css'

export default function SearchModal({ open, onClose, onChatCreate }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (query.length >= 1) {
      searchUsers()
    } else {
      setResults([])
    }
  }, [query])

  const searchUsers = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/users/search?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setResults(response.data)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateChat = async (user) => {
    setCreating(true)
    try {
      const response = await axios.post('/api/chats/private', 
        { userId: user.id },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      )
      
      onChatCreate({
        ...response.data.chat,
        recipient: user
      })
      
      onClose()
      setQuery('')
    } catch (error) {
      console.error('Create chat error:', error)
      alert('Ошибка создания чата')
    } finally {
      setCreating(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      className="search-modal"
    >
      <DialogTitle className="modal-title">
        <Box className="title-content">
          <SearchIcon />
          <Typography>Найти пользователя</Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent className="modal-content">
        <TextField
          fullWidth
          placeholder="Введите юзернейм..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          InputProps={{
            startAdornment: <SearchIcon color="action" />
          }}
          className="search-input"
        />

        <List className="search-results">
          {loading ? (
            <Typography className="loading-text">Поиск...</Typography>
          ) : results.length === 0 && query.length >= 1 ? (
            <Typography className="empty-text">Пользователи не найдены</Typography>
          ) : results.length === 0 ? (
            <Typography className="hint-text">
              Начните вводить юзернейм для поиска
            </Typography>
          ) : (
            results.map((user) => (
              <ListItem
                key={user.id}
                button
                onClick={() => handleCreateChat(user)}
                disabled={creating}
                className="user-item"
              >
                <ListItemAvatar>
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    variant="dot"
                    className={`online-badge ${user.online ? 'online' : ''}`}
                  >
                    <Avatar src={user.avatar} className="user-avatar">
                      {user.name[0]?.toUpperCase()}
                    </Avatar>
                  </Badge>
                </ListItemAvatar>
                <ListItemText
                  primary={user.name}
                  secondary={`@${user.username}`}
                  primaryTypographyProps={{
                    className: 'user-name'
                  }}
                  secondaryTypographyProps={{
                    className: 'user-username'
                  }}
                />
                <ChatIcon className="chat-icon" />
              </ListItem>
            ))
          )}
        </List>
      </DialogContent>
    </Dialog>
  )
}
