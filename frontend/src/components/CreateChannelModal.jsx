import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  Typography,
  IconButton
} from '@mui/material'
import {
  Close as CloseIcon,
  AddCircle as AddCircleIcon
} from '@mui/icons-material'
import axios from 'axios'
import './CreateChannelModal.css'

export default function CreateChannelModal({ open, onClose, onChannelCreate }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!name.trim()) {
      alert('Введите название канала')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('/api/chats/channel',
        { name: name.trim() },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      )

      onChannelCreate(response.data)
      onClose()
      setName('')
    } catch (error) {
      console.error('Create channel error:', error)
      alert('Ошибка создания канала')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setName('')
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="create-channel-modal"
    >
      <DialogTitle className="modal-title">
        <Box className="title-content">
          <AddCircleIcon />
          <Typography>Создать канал</Typography>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent className="modal-content">
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Название канала"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например: Общие обсуждения"
            autoFocus
            className="channel-name-input"
            helperText="Придумайте уникальное название для вашего канала"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading || !name.trim()}
            className="create-button"
          >
            {loading ? 'Создание...' : 'Создать канал'}
          </Button>
        </form>

        <Box className="info-box">
          <Typography variant="body2" className="info-title">
            💡 О каналах
          </Typography>
          <Typography variant="body2" className="info-text">
            Каналы - это чаты для групповых обсуждений. Создайте канал для общения с друзьями или сообществом.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  )
}
