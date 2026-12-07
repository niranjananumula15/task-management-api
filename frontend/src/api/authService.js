import api from './axios'

export const registerUser = async (username, email, password) => {
  const response = await api.post('/users/register', {
    username,
    email,
    password,
  })

  return response.data
}

export const loginUser = async (email, password) => {
  const formData = new URLSearchParams()

  formData.append('username', email)
  formData.append('password', password)

  const response = await api.post(
    '/auth/login',
    formData,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  )

  localStorage.setItem('access_token', response.data.access_token)

  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const logoutUser = () => {
  localStorage.removeItem('access_token')
}