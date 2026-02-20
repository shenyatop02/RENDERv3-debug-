import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Tab,
  Tabs,
  Alert,
  IconButton,
  InputAdornment
} from '@mui/material'
import { Visibility, VisibilityOff, Chat as ChatIcon } from '@mui/icons-material'
import './AuthPage.css'

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  )
}

export default function AuthPage() {
  const [tab, setTab] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const [loginData, setLoginData] = useState({ username: '', password: '' })
  const [registerData, setRegisterData] = useState({ name: '', username: '', password: '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(loginData.username, loginData.password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при входе')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await register(registerData.name, registerData.username, registerData.password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box className="auth-container">
      <Container maxWidth="sm">
        <Paper className="auth-paper" elevation={3}>
          <Box className="auth-header">
            <ChatIcon className="auth-icon" />
            <Typography variant="h3" className="auth-title">
              RENDER
            </Typography>
            <Typography variant="subtitle1" className="auth-subtitle">
              Мессенджер нового поколения
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={(e, v) => { setTab(v); setError('') }}
            centered
            className="auth-tabs"
          >
            <Tab label="Вход" />
            <Tab label="Регистрация" />
          </Tabs>

          {error && (
            <Alert severity="error" className="auth-error">
              {error}
            </Alert>
          )}

          <TabPanel value={tab} index={0}>
            <form onSubmit={handleLogin}>
              <TextField
                fullWidth
                label="Юзернейм"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                margin="normal"
                required
                autoComplete="username"
                autoFocus
              />
              <TextField
                fullWidth
                label="Пароль"
                type={showPassword ? 'text' : 'password'}
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                margin="normal"
                required
                autoComplete="current-password"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                className="auth-button"
              >
                {loading ? 'Вход...' : 'Войти'}
              </Button>
            </form>
          </TabPanel>

          <TabPanel value={tab} index={1}>
            <form onSubmit={handleRegister}>
              <TextField
                fullWidth
                label="Имя"
                value={registerData.name}
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                margin="normal"
                required
                autoComplete="name"
              />
              <TextField
                fullWidth
                label="Юзернейм"
                value={registerData.username}
                onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                margin="normal"
                required
                autoComplete="username"
                helperText="Минимум 3 символа, должен быть уникальным"
              />
              <TextField
                fullWidth
                label="Пароль"
                type={showPassword ? 'text' : 'password'}
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                margin="normal"
                required
                autoComplete="new-password"
                helperText="Минимум 6 символов"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                className="auth-button"
              >
                {loading ? 'Регистрация...' : 'Зарегистрироваться'}
              </Button>
            </form>
          </TabPanel>
        </Paper>
      </Container>
    </Box>
  )
}
