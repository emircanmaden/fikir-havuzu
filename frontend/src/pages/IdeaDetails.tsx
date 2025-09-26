import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Box, Button, Paper, Stack, Typography, Chip, Divider, Card, CardContent, Rating, Alert } from '@mui/material'
import { ArrowBack, Edit, Person, CalendarToday, Category, RateReview, Star } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type Idea = {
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

export default function IdeaDetails() {
	usePageTitle('Fikir/Öneri Havuzu - Fikir Detayları')
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const { enqueueSnackbar } = useSnackbar()
	const [idea, setIdea] = useState<Idea | null>(null)
	const [evaluations, setEvaluations] = useState<Evaluation[]>([])
	const [loading, setLoading] = useState(true)
	const [evaluationsLoading, setEvaluationsLoading] = useState(false)

	useEffect(() => {
		if (id) {
			loadIdea()
			loadEvaluations()
		}
	}, [id])

	async function loadIdea() {
		if (!id) return
		setLoading(true)
		try {
			const res = await fetchWithAuth(`/api/ideas/${id}`)
			if (!res.ok) throw new Error('Fikir bulunamadı')
			const data = await res.json()
			setIdea(data)
		} catch (err: any) {
			enqueueSnackbar(err.message ?? 'Fikir yüklenemedi', { variant: 'error' })
			navigate('/dashboard/ideas')
		} finally {
			setLoading(false)
		}
	}

	async function loadEvaluations() {
		if (!id) return
		setEvaluationsLoading(true)
		try {
			const res = await fetchWithAuth(`/api/ideas/${id}/evaluations`)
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
			case 'Product': return 'Ürün'
			case 'Service': return 'Hizmet'
			case 'Process': return 'Süreç'
			default: return subject
		}
	}

	const getSubjectIcon = (subject: string) => {
		switch (subject) {
			case 'Product': return '🏭'
			case 'Service': return '🛠️'
			case 'Process': return '⚙️'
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

	if (!idea) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
				<Typography>Fikir bulunamadı</Typography>
			</Box>
		)
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
				<Button
					startIcon={<ArrowBack />}
					onClick={() => navigate('/dashboard/ideas')}
					variant="outlined"
				>
					Geri
				</Button>
				<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
					Fikir Detayları
				</Typography>
			</Box>

			<Paper sx={{ p: 4, boxShadow: 2 }}>
				<Stack spacing={3}>
					<Box>
						<Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
							{idea.title}
						</Typography>
						<Chip
							icon={<Category />}
							label={`${getSubjectIcon(idea.subject)} ${getSubjectLabel(idea.subject)}`}
							color="primary"
							variant="outlined"
						/>
					</Box>

					<Divider />

					<Box>
						<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
							🎯 Amaçlanan Fayda
						</Typography>
						<Typography variant="body1" sx={{ lineHeight: 1.6 }}>
							{idea.benefit}
						</Typography>
					</Box>

					<Box>
						<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
							📝 Açıklama
						</Typography>
						<Typography variant="body1" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
							{idea.description}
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
									{idea.createdByUserEmail}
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
									{new Date(idea.createdAt).toLocaleDateString('tr-TR', {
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
							onClick={() => navigate(`/dashboard/ideas/${idea.id}/evaluate`)}
							variant="contained"
							color="primary"
						>
							Fikri Değerlendir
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
							Bu fikir için henüz değerlendirme yapılmamış.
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
														size="small"
													/>
													<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
														{new Date(evaluation.evaluatedAt).toLocaleDateString('tr-TR')}
													</Typography>
												</Box>
											</Box>

											<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
												<Star color="warning" />
												<Rating value={evaluation.score} readOnly size="small" />
												<Typography variant="body2" color="text.secondary">
													({evaluation.score}/10)
												</Typography>
											</Box>

											{evaluation.note && (
												<Box>
													<Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
														Değerlendirme Notu:
													</Typography>
													<Typography variant="body1" sx={{ 
														lineHeight: 1.6, 
														whiteSpace: 'pre-wrap',
														backgroundColor: 'grey.50',
														p: 2,
														borderRadius: 1
													}}>
														{evaluation.note}
													</Typography>
												</Box>
											)}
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
