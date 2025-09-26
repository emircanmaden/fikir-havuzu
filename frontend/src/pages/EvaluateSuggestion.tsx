import { useState, useEffect } from 'react'
import { Button, MenuItem, Paper, Stack, TextField, Typography, Box, Chip, Alert } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useParams, useNavigate } from 'react-router-dom'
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

export default function EvaluateSuggestion() {
    usePageTitle('Fikir/Öneri Havuzu - Öneri Değerlendirme')
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
    const [decision, setDecision] = useState<'Positive' | 'Negative'>('Positive')
    const [score, setScore] = useState(5)
    const [note, setNote] = useState('')
    const [loading, setLoading] = useState(false)
    const [suggestionLoading, setSuggestionLoading] = useState(false)
    const [checkingEvaluation, setCheckingEvaluation] = useState(false)
    const [alreadyEvaluated, setAlreadyEvaluated] = useState(false)
    const { enqueueSnackbar } = useSnackbar()

    useEffect(() => {
        if (id) {
            loadSuggestion()
            checkIfAlreadyEvaluated()
        }
    }, [id])

    async function loadSuggestion() {
        setSuggestionLoading(true)
        try {
            const res = await fetchWithAuth(`/api/suggestions/${id}`)
            if (!res.ok) throw new Error('Öneri bulunamadı')
            const data = await res.json()
            setSuggestion(data)
        } catch (err: any) {
            enqueueSnackbar(err.message ?? 'Öneri yüklenemedi', { variant: 'error' })
            navigate('/dashboard/suggestions')
        } finally {
            setSuggestionLoading(false)
        }
    }

    async function checkIfAlreadyEvaluated() {
        setCheckingEvaluation(true)
        try {
            const userRes = await fetchWithAuth('/api/users/me')
            if (!userRes.ok) throw new Error('Kullanıcı bilgileri alınamadı')
            const userData = await userRes.json()

            const evaluationsRes = await fetchWithAuth(`/api/suggestions/${id}/evaluations`)
            if (evaluationsRes.ok) {
                const evaluations = await evaluationsRes.json()
                const userEvaluation = evaluations.find((evaluation: any) =>
                    evaluation.evaluatedByUserEmail === userData.email
                )
                if (userEvaluation) {
                    setAlreadyEvaluated(true)
                }
            }
        } catch (error) {
            console.error('Değerlendirme kontrolü yapılamadı:', error)
        } finally {
            setCheckingEvaluation(false)
        }
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            if (!token) throw new Error('Giriş yapmanız gerekiyor')

            const userRes = await fetchWithAuth('/api/users/me')
            if (!userRes.ok) throw new Error('Kullanıcı bilgileri alınamadı')
            const userData = await userRes.json()

            const res = await fetchWithAuth(`/api/suggestions/${id}/evaluate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    EvaluatedByUserId: userData.id,
                    Decision: decision === 'Positive' ? 1 : 2,
                    Note: note,
                    Score: score
                })
            })

            if (!res.ok) {
                const errorData = await res.json().catch(() => null)
                throw new Error(errorData?.message || `Değerlendirme başarısız (${res.status})`)
            }

            enqueueSnackbar('Değerlendirme kaydedildi', { variant: 'success' })
            navigate(`/dashboard/suggestions/${id}`)
        } catch (err: any) {
            enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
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

    if (suggestionLoading || checkingEvaluation) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <Typography>Yükleniyor...</Typography>
            </Box>
        )
    }

    if (!suggestion) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <Typography color="error">Öneri bulunamadı</Typography>
            </Box>
        )
    }

    if (alreadyEvaluated) {
        return (
            <Box sx={{ maxWidth: 600, mx: 'auto', p: 3 }}>
                <Alert severity="warning" sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                        ⚠️ Bu öneriyi zaten değerlendirdiniz
                    </Typography>
                    <Typography variant="body2">
                        Bu öneri için daha önce bir değerlendirme yapmışsınız. Değerlendirmenizi görüntülemek için öneri detaylarına gidebilirsiniz.
                    </Typography>
                </Alert>
                <Button
                    variant="contained"
                    onClick={() => navigate(`/dashboard/suggestions/${id}`)}
                    fullWidth
                >
                    Öneri Detaylarına Git
                </Button>
            </Box>
        )
    }

    return (
        <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
            <Stack spacing={3}>
                {/* Öneri Bilgileri */}
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                        Değerlendirilecek Öneri
                    </Typography>
                    <Stack spacing={2}>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                {suggestion.title}
                            </Typography>
                            <Chip label={getSubjectLabel(suggestion.subject)} color="primary" variant="outlined" sx={{ mt: 1 }} />
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">Beklenen Fayda:</Typography>
                            <Typography variant="body1">{suggestion.benefit}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">Açıklama:</Typography>
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>{suggestion.description}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">Oluşturan:</Typography>
                            <Typography variant="body1">{suggestion.createdByUserEmail}</Typography>
                        </Box>
                    </Stack>
                </Paper>

                {/* Değerlendirme Formu */}
                <Paper sx={{ p: 3 }} component="form" onSubmit={submit}>
                    <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
                        Değerlendirme Formu
                    </Typography>
                    <Stack spacing={3}>
                        <TextField 
                            select 
                            label="Karar" 
                            value={decision} 
                            onChange={e => setDecision(e.target.value as any)}
                            fullWidth
                            required
                        >
                            <MenuItem value="Positive">✅ Olumlu</MenuItem>
                            <MenuItem value="Negative">❌ Olumsuz</MenuItem>
                        </TextField>
                        
                        <TextField 
                            label="Puan (1-10)" 
                            type="number" 
                            inputProps={{ min: 1, max: 10 }} 
                            value={score} 
                            onChange={e => setScore(Number(e.target.value))}
                            fullWidth
                            required
                        />
                        
                        <TextField 
                            label="Değerlendirme Notu" 
                            multiline 
                            rows={4} 
                            value={note} 
                            onChange={e => setNote(e.target.value)}
                            fullWidth
                            placeholder="Değerlendirmenizi detaylı olarak açıklayın..."
                        />
                        
                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                            <Button 
                                variant="outlined" 
                                onClick={() => navigate(`/dashboard/suggestions/${id}`)}
                                disabled={loading}
                            >
                                İptal
                            </Button>
                            <Button 
                                type="submit" 
                                variant="contained" 
                                disabled={loading}
                                sx={{ minWidth: 120 }}
                            >
                                {loading ? 'Kaydediliyor...' : 'Değerlendirmeyi Kaydet'}
                            </Button>
                        </Box>
                    </Stack>
                </Paper>
            </Stack>
        </Box>
    )
}
