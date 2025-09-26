import { useEffect, useState } from 'react'
import { 
  Button, IconButton, Paper, Stack, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Typography, Chip, Box, TextField,
  Card, CardContent, CardActions
} from '@mui/material'
import { useSnackbar } from 'notistack'
import { Edit, Block, Add, Search, Person, CheckCircle } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  employeeNo: string
  nationalId: string
  isActive: boolean
  createdAt: string
}

export default function UsersList() {
  usePageTitle('Fikir/Öneri Havuzu - Kullanıcı Yönetimi')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const { enqueueSnackbar } = useSnackbar()
  const navigate = useNavigate()

  async function load() {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/users')
      if (!res.ok) throw new Error('Kullanıcı listesi alınamadı')
      const data = await res.json()
      setUsers(data)
    } catch (e: any) {
      enqueueSnackbar(e.message ?? 'Hata', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function deactivate(id: string) {
    if (!confirm('Kullanıcı pasife alınsın mı?')) return
    const res = await fetchWithAuth(`/api/users/${id}/deactivate`, { method: 'POST' })
    if (res.ok) {
      enqueueSnackbar('Kullanıcı pasife alındı', { variant: 'success' })
      load()
    } else {
      enqueueSnackbar('İşlem başarısız', { variant: 'error' })
    }
  }

  async function activate(id: string) {
    if (!confirm('Kullanıcı aktif edilsin mi?')) return
    try {
      const res = await fetchWithAuth(`/api/users/${id}/activate`, { method: 'POST' })
      if (res.ok) {
        enqueueSnackbar('Kullanıcı aktif edildi', { variant: 'success' })
        load()
      } else {
        const errorData = await res.json().catch(() => null)
        console.error('API Error:', errorData)
        enqueueSnackbar(errorData?.message || `İşlem başarısız (${res.status})`, { variant: 'error' })
      }
    } catch (err: any) {
      enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
    }
  }

  const filteredUsers = users.filter(user => 
    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.employeeNo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Stack spacing={3}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        Kullanıcı Yönetimi
      </Typography>
      
      <Paper sx={{ p: 2 }}>
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          alignItems="center"
        >
          <TextField 
            size="small" 
            placeholder="Kullanıcı ara..." 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
            sx={{ minWidth: { xs: '100%', sm: 300 }, flex: 1 }}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
            }}
          />
          <Button 
            variant="contained" 
            onClick={() => navigate('/dashboard/users/create')}
            startIcon={<Add />}
            sx={{ ml: { xs: 0, sm: 'auto' }, mt: { xs: 1, sm: 0 } }}
          >
            Yeni Kullanıcı
          </Button>
        </Stack>
      </Paper>

      {/* Masaüstü: Tablo görünümü */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <TableContainer component={Paper} sx={{ boxShadow: 2, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: 'primary.main' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Ad Soyad</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sicil No</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>T.C. Kimlik</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Durum</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Kayıt Tarihi</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      {loading ? 'Yükleniyor...' : searchTerm ? 'Arama kriterlerine uygun kullanıcı bulunamadı' : 'Henüz kullanıcı bulunmuyor'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map(u => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Person sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {u.firstName} {u.lastName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.employeeNo}</TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {u.nationalId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={u.isActive ? 'Aktif' : 'Pasif'} 
                        color={u.isActive ? 'success' : 'error'} 
                        variant="outlined" 
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(u.createdAt).toLocaleDateString('tr-TR')}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <IconButton 
                          size="small" 
                          color="primary"
                          onClick={() => navigate(`/dashboard/users/${u.id}/edit`)}
                          title="Düzenle"
                        >
                          <Edit />
                        </IconButton>
                        {u.isActive ? (
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => deactivate(u.id)} 
                            title="Pasife Al"
                          >
                            <Block />
                          </IconButton>
                        ) : (
                          <IconButton 
                            size="small" 
                            color="success"
                            onClick={() => activate(u.id)} 
                            title="Aktif Et"
                          >
                            <CheckCircle />
                          </IconButton>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Mobil / Küçük ekran: Kart görünümü */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        {filteredUsers.length === 0 ? (
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography color="text.secondary">
              {loading ? 'Yükleniyor...' : searchTerm ? 'Arama kriterlerine uygun kullanıcı bulunamadı' : 'Henüz kullanıcı bulunmuyor'}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {filteredUsers.map(u => (
              <Card key={u.id} sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Stack spacing={0.5}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Person sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {u.firstName} {u.lastName}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                    <Typography variant="body2">Sicil No: {u.employeeNo}</Typography>
                    <Typography variant="body2">T.C.: {u.nationalId}</Typography>
                    <Box mt={1}>
                      <Chip 
                        label={u.isActive ? 'Aktif' : 'Pasif'} 
                        color={u.isActive ? 'success' : 'error'} 
                        variant="outlined" 
                        size="small"
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" mt={1}>
                      {new Date(u.createdAt).toLocaleDateString('tr-TR')}
                    </Typography>
                  </Stack>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end' }}>
                  <IconButton 
                    size="small" 
                    color="primary"
                    onClick={() => navigate(`/dashboard/users/${u.id}/edit`)}
                  >
                    <Edit />
                  </IconButton>
                  {u.isActive ? (
                    <IconButton size="small" color="error" onClick={() => deactivate(u.id)}>
                      <Block />
                    </IconButton>
                  ) : (
                    <IconButton size="small" color="success" onClick={() => activate(u.id)}>
                      <CheckCircle />
                    </IconButton>
                  )}
                </CardActions>
              </Card>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  )
}
