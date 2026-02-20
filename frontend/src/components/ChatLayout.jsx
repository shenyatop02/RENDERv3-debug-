import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import ChatArea from './ChatArea'
import SearchModal from './SearchModal'
import CreateChannelModal from './CreateChannelModal'
import { useSocket } from '../context/SocketContext'
import './ChatLayout.css'

export default function ChatLayout() {
  const [selectedChat, setSelectedChat] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [createChannelOpen, setCreateChannelOpen] = useState(false)
  const [chats, setChats] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768)
  const { socket } = useSocket()

  useEffect(() => {
    const handleResize = () => {
      setSidebarOpen(window.innerWidth > 768)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (socket) {
      socket.on('chat:update', (data) => {
        setChats(prevChats => {
          return prevChats.map(chat => {
            if (chat.id === data.chatId) {
              return {
                ...chat,
                last_message: data.lastMessage,
                last_message_type: data.lastMessageType,
                last_sender_id: data.lastSender
              }
            }
            return chat
          }).sort((a, b) => {
            // Sort by last message time
            return new Date(b.last_message_time || 0) - new Date(a.last_message_time || 0)
          })
        })
      })
    }
    return () => {
      if (socket) {
        socket.off('chat:update')
      }
    }
  }, [socket])

  const handleChatSelect = (chat) => {
    setSelectedChat(chat)
    if (window.innerWidth <= 768) {
      setSidebarOpen(false)
    }
  }

  const handleBackToList = () => {
    setSelectedChat(null)
    setSidebarOpen(true)
  }

  return (
    <div className="chat-layout">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onChatSelect={handleChatSelect}
        selectedChat={selectedChat}
        chats={chats}
        setChats={setChats}
        onSearchOpen={() => setSearchOpen(true)}
        onCreateChannelOpen={() => setCreateChannelOpen(true)}
      />
      
      {selectedChat ? (
        <ChatArea
          chat={selectedChat}
          onBack={handleBackToList}
        />
      ) : (
        <div className="empty-state">
          <div className="empty-state-content">
            <h2>🟣 RENDER</h2>
            <p>Выберите чат или найдите пользователя</p>
          </div>
        </div>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onChatCreate={handleChatSelect}
      />

      <CreateChannelModal
        open={createChannelOpen}
        onClose={() => setCreateChannelOpen(false)}
        onChannelCreate={(chat) => {
          setChats(prev => [chat, ...prev])
          handleChatSelect(chat)
        }}
      />
    </div>
  )
}
