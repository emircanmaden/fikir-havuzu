import { useState } from 'react'
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'
import { usePageTitle } from '../hooks/usePageTitle'

export default function Login() {
  usePageTitle('Fikir/Öneri Havuzu - Giriş')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!res.ok) throw new Error('Giriş başarısız')
      const data = await res.json()
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      enqueueSnackbar('Giriş başarılı', { variant: 'success' })
      location.href = '/dashboard/'
    } catch (err: any) {
      enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      px: { xs: 2, sm: 0 },
      py: { xs: 4, sm: 0 },
      overflow: 'hidden',
    }}>
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: '100%',
          maxWidth: 400,
          p: { xs: 3, sm: 6 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 4,
          boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
          transition: 'transform 0.2s',
          '&:hover': { transform: { xs: 'none', sm: 'translateY(-5px)' } },
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            color: 'primary.main',
            fontSize: { xs: '1.6rem', sm: '2rem' },
            mb: 3,
            textAlign: 'center',
          }}
        >
          Fikir Havuzu - Giriş
        </Typography>

        <Stack spacing={2} sx={{ width: '100%' }}>
          <TextField
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            autoFocus
            placeholder="ornek@email.com"
            size="small"
          />
          <TextField
            label="Şifre"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            placeholder="Şifrenizi girin"
            size="small"
          />
          <Button
            disabled={loading}
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{
              py: { xs: 1.2, sm: 1.5 },
              fontWeight: 600,
              fontSize: { xs: '0.9rem', sm: '1rem' },
              background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #764ba2 0%, #667eea 100%)',
              },
            }}
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}
