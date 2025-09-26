import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
    Box, 
    Button, 
    Card, 
    CardContent, 
    Chip, 
    IconButton, 
    InputAdornment, 
    Paper, 
    Stack, 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    TextField, 
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material'
import { Add, Search, Visibility, RateReview } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type Suggestion = {
    id: string
    title: string
    subject: string
    benefit: string
    description: string
    createdAt: string
    createdByUserId: string
    createdByUserEmail: string
}

export default function Suggestions() {
    usePageTitle('Fikir/Öneri Havuzu - Öneriler')
    const navigate = useNavigate()
    const { enqueueSnackbar } = useSnackbar()
    const [suggestions, setSuggestions] = useState<Suggestion[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [q, setQ] = useState('')
    const [subjectFilter, setSubjectFilter] = useState('')

    useEffect(() => {
        load()
    }, [q, subjectFilter])

    async function load() {
        setLoading(true)
        setError(null)
        try {
            let url = '/api/suggestions?'
            const params = new URLSearchParams()
            if (q) params.append('title', q)
            if (subjectFilter) params.append('subject', subjectFilter)
            url += params.toString()

            const res = await fetchWithAuth(url)
            if (!res.ok) throw new Error('Öneriler yüklenemedi')
            const data = await res.json()
            setSuggestions(data)
        } catch (err: any) {
            setError(err.message)
            enqueueSnackbar(err.message, { variant: 'error' })
        } finally {
            setLoading(false)
        }
    }

    const getSubjectLabel = (subject: string) => {
        switch (subject) {
            case 'Process': return 'Süreç'
            case 'Service': return 'Hizmet'
            case 'Product': return 'Ürün'
            case 'Technology': return 'Teknoloji'
            case 'Management': return 'Yönetim'
            case 'Other': return 'Diğer'
            default: return subject
        }
    }

    const getSubjectColor = (subject: string) => {
        switch (subject) {
            case 'Process': return 'primary'
            case 'Service': return 'secondary'
            case 'Product': return 'success'
            case 'Technology': return 'info'
            case 'Management': return 'warning'
            case 'Other': return 'default'
            default: return 'default'
        }
    }

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        💡 Öneriler
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => navigate('/dashboard/suggestions/create')}
                        sx={{ borderRadius: 2 }}
                    >
                        Yeni Öneri
                    </Button>
                </Box>

                {/* Filters */}
                <Paper sx={{ p: 2 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <TextField
                            placeholder="Öneri başlığında ara..."
                            value={q}
                            onChange={e => setQ(e.target.value)}
                            size="small"
                            sx={{ minWidth: { xs: '100%', sm: 250 }, flex: 1 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                )
                            }}
                        />
                        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
                            <InputLabel>Konu</InputLabel>
                            <Select
                                value={subjectFilter}
                                label="Konu"
                                onChange={e => setSubjectFilter(e.target.value)}
                            >
                                <MenuItem value="">Tümü</MenuItem>
                                <MenuItem value="Process">Süreç</MenuItem>
                                <MenuItem value="Service">Hizmet</MenuItem>
                                <MenuItem value="Product">Ürün</MenuItem>
                                <MenuItem value="Technology">Teknoloji</MenuItem>
                                <MenuItem value="Management">Yönetim</MenuItem>
                                <MenuItem value="Other">Diğer</MenuItem>
                            </Select>
                        </FormControl>
                    </Stack>
                </Paper>

                {/* Masaüstü - Tablo */}
                <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                    <Card>
                        <CardContent sx={{ p: 0 }}>
                            <TableContainer sx={{ overflowX: 'auto' }}>
                                <Table sx={{ minWidth: 650 }}>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: 'grey.50' }}>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Başlık</TableCell>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Konu</TableCell>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Fayda</TableCell>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Oluşturan</TableCell>
                                            <TableCell sx={{ fontWeight: 'bold' }}>Tarih</TableCell>
                                            <TableCell sx={{ fontWeight: 'bold' }}>İşlemler</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {suggestions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                                    <Typography color="text.secondary">
                                                        {loading ? 'Yükleniyor...' :
                                                        (q || subjectFilter) ? 'Filtre kriterlerine uygun öneri bulunamadı' :
                                                        'Henüz öneri bulunmuyor'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            suggestions.map(s => (
                                                <TableRow key={s.id} hover>
                                                    <TableCell>
                                                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                                            {s.title}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip 
                                                            label={getSubjectLabel(s.subject)} 
                                                            color={getSubjectColor(s.subject) as any}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" sx={{ 
                                                            maxWidth: 200, 
                                                            overflow: 'hidden', 
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap'
                                                        }}>
                                                            {s.benefit}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>{s.createdByUserEmail}</TableCell>
                                                    <TableCell>{new Date(s.createdAt).toLocaleDateString('tr-TR')}</TableCell>
                                                    <TableCell>
                                                        <Stack direction="row" spacing={1}>
                                                            <IconButton
                                                                size="small"
                                                                color="info"
                                                                onClick={() => navigate(`/dashboard/suggestions/${s.id}`)}
                                                                title="Detayları Görüntüle"
                                                            >
                                                                <Visibility />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                color="primary"
                                                                onClick={() => navigate(`/dashboard/suggestions/${s.id}/evaluate`)}
                                                                title="Değerlendir"
                                                            >
                                                                <RateReview />
                                                            </IconButton>
                                                        </Stack>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Box>

                {/* Telefon - Kart görünümü */}
                <Stack spacing={2} sx={{ display: { xs: 'flex', md: 'none' } }}>
                    {suggestions.length === 0 ? (
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                            <Typography color="text.secondary">
                                {loading ? 'Yükleniyor...' : 'Henüz öneri bulunmuyor'}
                            </Typography>
                        </Paper>
                    ) : (
                        suggestions.map(s => (
                            <Paper key={s.id} sx={{ p: 2 }}>
                                <Typography variant="subtitle1" fontWeight="bold">{s.title}</Typography>
                                <Chip 
                                    label={getSubjectLabel(s.subject)} 
                                    color={getSubjectColor(s.subject) as any}
                                    size="small"
                                    sx={{ my: 1 }}
                                />
                                <Typography variant="body2" color="text.secondary">{s.benefit}</Typography>
                                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                    {new Date(s.createdAt).toLocaleDateString('tr-TR')} • {s.createdByUserEmail}
                                </Typography>
                                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                    <IconButton size="small" color="info" onClick={() => navigate(`/dashboard/suggestions/${s.id}`)}>
                                        <Visibility />
                                    </IconButton>
                                    <IconButton size="small" color="primary" onClick={() => navigate(`/dashboard/suggestions/${s.id}/evaluate`)}>
                                        <RateReview />
                                    </IconButton>
                                </Stack>
                            </Paper>
                        ))
                    )}
                </Stack>
            </Stack>
        </Box>
    )
}
