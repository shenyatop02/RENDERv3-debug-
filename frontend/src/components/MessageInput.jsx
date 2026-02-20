import React, { useState, useRef } from 'react'
import { Box, IconButton, TextField, InputAdornment, Typography } from '@mui/material'
import {
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  Close as CloseIcon,
  Image as ImageIcon,
  Videocam as VideocamIcon
} from '@mui/icons-material'
import axios from 'axios'
import './MessageInput.css'

export default function MessageInput({ onSendMessage, onTyping, replyTo, onCancelReply }) {
  const [message, setMessage] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      
      if (selectedFile.type.startsWith('image/') || selectedFile.type.startsWith('video/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result)
        }
        reader.readAsDataURL(selectedFile)
      }
    }
  }

  const handleRemoveFile = () => {
    setFile(null)
    setPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUploadFile = async () => {
    if (!file) return null

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })

      return {
        url: response.data.url,
        type: response.data.type
      }
    } catch (error) {
      console.error('Upload error:', error)
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSend = async () => {
    if ((!message.trim() && !file) || uploading) return

    let fileData = null
    if (file) {
      fileData = await handleUploadFile()
      if (!fileData) {
        alert('Ошибка загрузки файла')
        return
      }
    }

    const type = fileData ? fileData.type : 'text'
    const content = message.trim() || ''
    const fileUrl = fileData?.url || null

    onSendMessage(content, type, fileUrl)
    
    setMessage('')
    handleRemoveFile()
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    onTyping()
  }

  const getFileIcon = () => {
    if (preview) {
      if (file?.type.startsWith('video/')) {
        return <VideocamIcon />
      }
      return <ImageIcon />
    }
    return <AttachFileIcon />
  }

  return (
    <Box className="message-input">
      {replyTo && (
        <Box className="reply-indicator">
          <Typography variant="caption">Ответ на сообщение</Typography>
          <IconButton size="small" onClick={onCancelReply}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {preview && (
        <Box className="file-preview">
          {file?.type.startsWith('video/') ? (
            <video src={preview} controls />
          ) : (
            <img src={preview} alt="Preview" />
          )}
          <IconButton className="remove-file" onClick={handleRemoveFile}>
            <CloseIcon />
          </IconButton>
        </Box>
      )}

      <Box className="input-container">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <IconButton
          onClick={() => fileInputRef.current?.click()}
          className="attach-button"
          disabled={uploading}
        >
          {getFileIcon()}
        </IconButton>

        <TextField
          fullWidth
          placeholder="Напишите сообщение..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          multiline
          maxRows={4}
          className="text-input"
          disabled={uploading}
        />

        <IconButton
          onClick={handleSend}
          className="send-button"
          disabled={(!message.trim() && !file) || uploading}
        >
          {uploading ? '⏳' : <SendIcon />}
        </IconButton>
      </Box>
    </Box>
  )
}
