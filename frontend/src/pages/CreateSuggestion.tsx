import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
    Box, 
    Button, 
    Card, 
    CardContent, 
    FormControl, 
    InputLabel, 
    MenuItem, 
    Paper, 
    Select, 
    Stack, 
    TextField, 
    Typography,
    Alert
} from '@mui/material'
import { ArrowBack, Save } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

export default function CreateSuggestion() {
    usePageTitle('Fikir/Öneri Havuzu - Öneri Oluştur')
    const navigate = useNavigate()
    const { enqueueSnackbar } = useSnackbar()
    const [title, setTitle] = useState('')
    const [subject, setSubject] = useState('')
    const [benefit, setBenefit] = useState('')
    const [description, setDescription] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)

    async function submit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            if (!token) throw new Error('Giriş yapmanız gerekiyor')

            const userRes = await fetchWithAuth('/api/users/me')
            if (!userRes.ok) {
                const errorText = await userRes.text()
                console.error('CreateSuggestion: User API error:', errorText)
                throw new Error('Kullanıcı bilgileri alınamadı')
            }
            const userData = await userRes.json()

            const form = new FormData()
            form.append('Title', title)
            form.append('Subject', subject)
            form.append('Benefit', benefit)
            form.append('Description', description)
            form.append('CreatedByUserId', userData.id)
            if (file) {
                form.append('File', file)
            }

            const res = await fetchWithAuth('/api/suggestions', {
                method: 'POST',
                body: form
            })
            if (!res.ok) {
                const errorData = await res.json().catch(() => null)
                console.error('API Error:', errorData)
                throw new Error(errorData?.message || `Kayıt başarısız (${res.status})`)
            }
            enqueueSnackbar('Öneri oluşturuldu', { variant: 'success' })
            navigate('/dashboard/suggestions')
        } catch (err: any) {
            enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
            <Stack spacing={3}>
                <Button
                    variant="outlined"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/dashboard/suggestions')}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    Önerilere Geri Dön
                </Button>

                <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
                        💡 Yeni Öneri Oluştur
                    </Typography>

                    <Box component="form" onSubmit={submit}>
                        <Stack spacing={3}>
                            <TextField
                                label="Öneri Başlığı"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                fullWidth
                                required
                                placeholder="Önerinizin kısa ve açıklayıcı başlığını yazın"
                            />

                            <FormControl fullWidth required>
                                <InputLabel>Konu</InputLabel>
                                <Select
                                    value={subject}
                                    label="Konu"
                                    onChange={e => setSubject(e.target.value)}
                                >
                                    <MenuItem value="Process">Süreç</MenuItem>
                                    <MenuItem value="Service">Hizmet</MenuItem>
                                    <MenuItem value="Product">Ürün</MenuItem>
                                    <MenuItem value="Technology">Teknoloji</MenuItem>
                                    <MenuItem value="Management">Yönetim</MenuItem>
                                    <MenuItem value="Other">Diğer</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                label="Beklenen Fayda"
                                value={benefit}
                                onChange={e => setBenefit(e.target.value)}
                                fullWidth
                                required
                                multiline
                                rows={3}
                                placeholder="Bu önerinin uygulanması durumunda ne gibi faydalar sağlanacağını açıklayın"
                            />

                            <TextField
                                label="Detaylı Açıklama"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                fullWidth
                                required
                                multiline
                                rows={6}
                                placeholder="Önerinizi detaylı bir şekilde açıklayın. Nasıl uygulanacağı, hangi adımların atılacağı gibi bilgileri ekleyin"
                            />

                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                    Ek Dosya (İsteğe Bağlı)
                                </Typography>
                                <input
                                    type="file"
                                    onChange={e => setFile(e.target.files?.[0] || null)}
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                                    style={{ width: '100%' }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                    Desteklenen formatlar: PDF, Word, Excel, PowerPoint, TXT, resim dosyaları
                                </Typography>
                            </Box>

                            <Alert severity="info">
                                <Typography variant="body2">
                                    <strong>💡 İpucu:</strong> Önerinizi oluşturduktan sonra, yetkili kişiler tarafından değerlendirilecek ve size geri bildirim verilecektir.
                                </Typography>
                            </Alert>

                            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                <Button
                                    variant="outlined"
                                    onClick={() => navigate('/dashboard/suggestions')}
                                    disabled={loading}
                                >
                                    İptal
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<Save />}
                                    disabled={loading || !title || !subject || !benefit || !description}
                                    sx={{ minWidth: 120 }}
                                >
                                    {loading ? 'Kaydediliyor...' : 'Öneri Oluştur'}
                                </Button>
                            </Box>
                        </Stack>
                    </Box>
                </Paper>
            </Stack>
        </Box>
    )
}
