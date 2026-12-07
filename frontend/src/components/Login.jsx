
import { useState } from 'react'
import {
  loginUser,
  registerUser,
  getCurrentUser,
} from '../api/authService'

function Login({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)
      setError('')

      if (mode === 'register') {
        await registerUser(username.trim(), email.trim(), password)
      }

      await loginUser(email.trim(), password)

      const user = await getCurrentUser()
      onLogin(user)

    } catch (err) {
      const detail = err.response?.data?.detail

      setError(
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map(item => item.msg).join(', ')
            : mode === 'register'
              ? 'Registration failed. Please try again.'
              : 'Login failed. Please check your credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setPassword('')
  }

  return (
    <div className="login-container">
      <div className="login-card">

        <h1>Task<span>Flow</span></h1>

        <p className="login-subtitle">
          {mode === 'login'
            ? 'Sign in to manage your tasks.'
            : 'Create your account and start organizing.'}
        </p>

        <div className="auth-toggle">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>

          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => switchMode('register')}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          {mode === 'register' && (
            <>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </>
          )}

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>

        </form>

        <p className="auth-switch-text">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          {' '}
          <button
            type="button"
            onClick={() => switchMode(
              mode === 'login' ? 'register' : 'login'
            )}
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>

      </div>
    </div>
  )
}

export default Login
