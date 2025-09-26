import { useState } from 'react'
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useNavigate, Link } from 'react-router-dom'
import { PersonAdd, ArrowBack } from '@mui/icons-material'

export default function Register() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [employeeNo, setEmployeeNo] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { enqueueSnackbar } = useSnackbar()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      enqueueSnackbar('Şifreler eşleşmiyor', { variant: 'error' })
      return
    }

    if (password.length < 6) {
      enqueueSnackbar('Şifre en az 6 karakter olmalıdır', { variant: 'error' })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          employeeNo,
          nationalId,
          password
        })
      })

      if (response.ok) {
        enqueueSnackbar('Kayıt başarılı! Giriş yapabilirsiniz.', { variant: 'success' })
        navigate('/login')
      } else {
        const error = await response.text()
        enqueueSnackbar(error || 'Kayıt sırasında hata oluştu', { variant: 'error' })
      }
    } catch (error) {
      enqueueSnackbar('Bağlantı hatası', { variant: 'error' })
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
      overflow: 'hidden',
      px: { xs: 2, sm: 0 }, // mobil kenar boşluğu
      py: { xs: 4, sm: 0 },
    }}>
      <Paper sx={{ 
        p: { xs: 3, sm: 5 },
        width: '100%',
        maxWidth: 600,
        borderRadius: 4,
        boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 2, sm: 3 },
        transition: 'transform 0.2s',
        '&:hover': { transform: { xs: 'none', sm: 'translateY(-5px)' } }, 
      }}>
        <Stack spacing={2} alignItems="center">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonAdd color="primary" sx={{ fontSize: { xs: 28, sm: 32 } }} />
            <Typography 
              variant="h4" 
              fontWeight="bold" 
              color="primary.main"
              sx={{ fontSize: { xs: '1.6rem', sm: '2rem' } }}
            >
              Kayıt Ol
            </Typography>
          </Box>

          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
          >
            Fikir Havuzu sistemine katılmak için bilgilerinizi girin
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <Stack spacing={{ xs: 2, sm: 3 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Ad"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  fullWidth
                  placeholder="Adınızı girin"
                  size="small"
                />
                <TextField
                  label="Soyad"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  fullWidth
                  placeholder="Soyadınızı girin"
                  size="small"
                />
              </Stack>

              <TextField
                label="E-posta"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
                placeholder="ornek@email.com"
                size="small"
              />

              <TextField
                label="Telefon"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                fullWidth
                placeholder="0555 123 45 67"
                size="small"
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Sicil No"
                  value={employeeNo}
                  onChange={(e) => setEmployeeNo(e.target.value)}
                  required
                  fullWidth
                  placeholder="Sicil numaranız"
                  size="small"
                />
                <TextField
                  label="T.C. Kimlik No"
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                  required
                  fullWidth
                  placeholder="11 haneli kimlik numaranız"
                  size="small"
                />
              </Stack>

              <TextField
                label="Şifre"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                placeholder="En az 6 karakter"
                helperText="Şifre en az 6 karakter olmalıdır"
                size="small"
              />

              <TextField
                label="Şifre Tekrar"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                fullWidth
                placeholder="Şifrenizi tekrar girin"
                size="small"
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  disabled={loading}
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<PersonAdd />}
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
                  {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
                </Button>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/login"
                  size="large"
                  fullWidth
                  startIcon={<ArrowBack />}
                  sx={{
                    py: { xs: 1.2, sm: 1.5 },
                    fontWeight: 600,
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                    borderColor: '#667eea',
                    color: '#667eea',
                    '&:hover': {
                      borderColor: '#764ba2',
                      color: '#764ba2',
                    },
                  }}
                >
                  Giriş Yap
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      </Paper>
    </Box>
  )
}
