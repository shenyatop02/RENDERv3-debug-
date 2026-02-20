import React from 'react'
import { SocketProvider } from '../context/SocketContext'
import ChatLayout from '../components/ChatLayout'
import './MainPage.css'

export default function MainPage() {
  return (
    <SocketProvider>
      <div className="main-page">
        <ChatLayout />
      </div>
    </SocketProvider>
  )
}
