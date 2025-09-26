import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Box, Button, Paper, Stack, Typography, Chip, Divider, Card, CardContent, Rating, Alert } from '@mui/material'
import { ArrowBack, Edit, Person, CalendarToday, Category, RateReview, Star } from '@mui/icons-material'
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

type Evaluation = {
    id: string
    decision: 'Positive' | 'Negative'
    score: number
    note: string
    evaluatedAt: string
    evaluatedByUserEmail: string
    evaluatedByUserName: string
}

export default function SuggestionDetails() {
    usePageTitle('Fikir/Öneri Havuzu - Öneri Detayları')
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { enqueueSnackbar } = useSnackbar()
    const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
    const [evaluations, setEvaluations] = useState<Evaluation[]>([])
    const [loading, setLoading] = useState(true)
    const [evaluationsLoading, setEvaluationsLoading] = useState(false)

    useEffect(() => {
        if (id) {
            loadSuggestion()
            loadEvaluations()
        }
    }, [id])

    async function loadSuggestion() {
        if (!id) return
        setLoading(true)
        try {
            const res = await fetchWithAuth(`/api/suggestions/${id}`)
            if (!res.ok) {
                const errorData = await res.json().catch(() => null)
                throw new Error(errorData?.message || `Öneri detayları alınamadı (${res.status})`)
            }
            const data = await res.json()
            setSuggestion(data)
        } catch (err: any) {
            enqueueSnackbar(err.message ?? 'Öneri yüklenemedi', { variant: 'error' })
            navigate('/dashboard/suggestions')
        } finally {
            setLoading(false)
        }
    }

    async function loadEvaluations() {
        if (!id) return
        setEvaluationsLoading(true)
        try {
            const res = await fetchWithAuth(`/api/suggestions/${id}/evaluations`)
            if (res.ok) {
                const data = await res.json()
                const convertedData = data.map((evaluation: any) => ({
                    ...evaluation,
                    decision: evaluation.decision === 1 ? 'Positive' : 'Negative'
                }))
                setEvaluations(convertedData)
            }
        } catch (error) {
            console.error('Değerlendirmeler yüklenemedi:', error)
        } finally {
            setEvaluationsLoading(false)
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

    const getSubjectIcon = (subject: string) => {
        switch (subject) {
            case 'Process': return '⚙️'
            case 'Service': return '🛠️'
            case 'Product': return '🏭'
            case 'Technology': return '💻'
            case 'Management': return '👥'
            case 'Other': return '📋'
            default: return '📋'
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                <Typography>Yükleniyor...</Typography>
            </Box>
        )
    }

    if (!suggestion) {
        return (
            <Alert severity="info" sx={{ mt: 4 }}>
                Öneri bulunamadı.
            </Alert>
        )
    }

    return (
        <Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
            <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={() => navigate('/dashboard/suggestions')}
                sx={{ alignSelf: 'flex-start' }}
            >
                Önerilere Geri Dön
            </Button>

            <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            {suggestion.title}
                        </Typography>
                        <Chip
                            label={`${getSubjectIcon(suggestion.subject)} ${getSubjectLabel(suggestion.subject)}`}
                            color="primary"
                            variant="outlined"
                            sx={{ mt: 1 }}
                        />
                    </Box>

                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                            ✨ Beklenen Fayda
                        </Typography>
                        <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                            {suggestion.benefit}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                            📝 Detaylı Açıklama
                        </Typography>
                        <Typography variant="body1" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {suggestion.description}
                        </Typography>
                    </Box>

                    <Divider />

                    <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Person color="action" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Oluşturan
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                    {suggestion.createdByUserEmail}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CalendarToday color="action" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Oluşturulma Tarihi
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                    {new Date(suggestion.createdAt).toLocaleDateString('tr-TR', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </Typography>
                            </Box>
                        </Box>
                    </Stack>

                    <Box sx={{ display: 'flex', gap: 2, pt: 2 }}>
                        <Button
                            startIcon={<Edit />}
                            onClick={() => navigate(`/dashboard/suggestions/${suggestion.id}/evaluate`)}
                            variant="contained"
                            color="primary"
                        >
                            Öneriyi Değerlendir
                        </Button>
                    </Box>
                </Stack>
            </Paper>

            {/* Değerlendirmeler Bölümü */}
            <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Stack spacing={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <RateReview color="primary" />
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            Değerlendirmeler ({evaluations.length})
                        </Typography>
                    </Box>

                    {evaluationsLoading ? (
                        <Typography>Değerlendirmeler yükleniyor...</Typography>
                    ) : evaluations.length === 0 ? (
                        <Alert severity="info">
                            Bu öneri için henüz değerlendirme yapılmamış.
                        </Alert>
                    ) : (
                        <Stack spacing={2}>
                            {evaluations.map((evaluation) => (
                                <Card key={evaluation.id} variant="outlined" sx={{ p: 2 }}>
                                    <CardContent sx={{ p: 0 }}>
                                        <Stack spacing={2}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                                        {evaluation.evaluatedByUserName}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {evaluation.evaluatedByUserEmail}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ textAlign: 'right' }}>
                                                    <Chip
                                                        label={evaluation.decision === 'Positive' ? '✅ Olumlu' : '❌ Olumsuz'}
                                                        color={evaluation.decision === 'Positive' ? 'success' : 'error'}
                                                        variant="outlined"
                                                        sx={{ mb: 1 }}
                                                    />
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <Star color="warning" fontSize="small" />
                                                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                            {evaluation.score}/10
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Box>
                                            
                                            {evaluation.note && (
                                                <Box>
                                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                        Değerlendirme Notu:
                                                    </Typography>
                                                    <Typography variant="body1" sx={{ 
                                                        backgroundColor: 'grey.50', 
                                                        p: 2, 
                                                        borderRadius: 1,
                                                        fontStyle: 'italic'
                                                    }}>
                                                        "{evaluation.note}"
                                                    </Typography>
                                                </Box>
                                            )}
                                            
                                            <Typography variant="caption" color="text.secondary">
                                                {new Date(evaluation.evaluatedAt).toLocaleDateString('tr-TR', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Typography>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            ))}
                        </Stack>
                    )}
                </Stack>
            </Paper>
        </Stack>
    )
}
