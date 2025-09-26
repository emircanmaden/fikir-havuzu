import { useState, useEffect } from 'react'
import { Button, MenuItem, Paper, Stack, TextField, Typography, Box, Chip, Alert } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useParams, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type Idea = {
	id: string
	title: string
	subject: string
	benefit: string
	description: string
	createdByUserEmail: string
}

export default function EvaluateIdea() {
	usePageTitle('Fikir/Öneri Havuzu - Fikir Değerlendirme')
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const [idea, setIdea] = useState<Idea | null>(null)
	const [decision, setDecision] = useState<'Positive' | 'Negative'>('Positive')
	const [score, setScore] = useState(5)
	const [note, setNote] = useState('')
	const [loading, setLoading] = useState(false)
	const [ideaLoading, setIdeaLoading] = useState(false)
	const [alreadyEvaluated, setAlreadyEvaluated] = useState(false)
	const [checkingEvaluation, setCheckingEvaluation] = useState(false)
	const { enqueueSnackbar } = useSnackbar()

	useEffect(() => {
		if (id) {
			loadIdea()
			checkIfAlreadyEvaluated()
		}
	}, [id])

	async function loadIdea() {
		setIdeaLoading(true)
		try {
			const res = await fetchWithAuth(`/api/ideas/${id}`)
			if (!res.ok) throw new Error('Fikir bulunamadı')
			const data = await res.json()
			setIdea(data)
		} catch (err: any) {
			enqueueSnackbar(err.message ?? 'Fikir yüklenemedi', { variant: 'error' })
			navigate('/dashboard/ideas')
		} finally {
			setIdeaLoading(false)
		}
	}

	async function checkIfAlreadyEvaluated() {
		if (!id) return
		
		setCheckingEvaluation(true)
		try {
			const userRes = await fetchWithAuth('/api/users/me')
			if (!userRes.ok) return
			const userData = await userRes.json()

			const evaluationsRes = await fetchWithAuth(`/api/ideas/${id}/evaluations`)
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
			console.error('Değerlendirme kontrolü hatası:', error)
		} finally {
			setCheckingEvaluation(false)
		}
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault()
		if (!id) return
		
		setLoading(true)
		try {
			const token = localStorage.getItem('accessToken')
			if (!token) throw new Error('Giriş yapmanız gerekiyor')
			
			const userRes = await fetchWithAuth('/api/users/me')
			if (!userRes.ok) throw new Error('Kullanıcı bilgileri alınamadı')
			const userData = await userRes.json()
			
			const requestBody = { 
				decision: decision === 'Positive' ? 1 : 2, 
				score, 
				note, 
				EvaluatedByUserId: userData.id 
			}
			const res = await fetchWithAuth(`/api/ideas/${id}/evaluate`, {
				method: 'POST',
				body: JSON.stringify(requestBody)
			})
			if (!res.ok) {
				const errorData = await res.json().catch(() => null)
				console.error('API Error:', errorData)
				throw new Error(errorData?.message || `Değerlendirme başarısız (${res.status})`)
			}
			enqueueSnackbar('Değerlendirme kaydedildi', { variant: 'success' })
			navigate('/dashboard/ideas')
		} catch (err: any) {
			enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
		} finally {
			setLoading(false)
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

	if (ideaLoading || checkingEvaluation) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
				<Typography>Yükleniyor...</Typography>
			</Box>
		)
	}

	if (!idea) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
				<Typography color="error">Fikir bulunamadı</Typography>
			</Box>
		)
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
			<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
				Fikir/Öneri Değerlendirme
			</Typography>

			{/* Fikir Bilgileri */}
			<Paper sx={{ p: 3, bgcolor: 'grey.50' }}>
				<Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
					Değerlendirilecek Fikir
				</Typography>
				<Stack spacing={2}>
					<Box>
						<Typography variant="subtitle2" color="text.secondary">Başlık</Typography>
						<Typography variant="h6" sx={{ fontWeight: 'bold' }}>{idea.title}</Typography>
					</Box>
					<Box>
						<Typography variant="subtitle2" color="text.secondary">Konu</Typography>
						<Chip label={getSubjectLabel(idea.subject)} color="primary" variant="outlined" />
					</Box>
					<Box>
						<Typography variant="subtitle2" color="text.secondary">Fayda</Typography>
						<Typography>{idea.benefit}</Typography>
					</Box>
					<Box>
						<Typography variant="subtitle2" color="text.secondary">Açıklama</Typography>
						<Typography>{idea.description}</Typography>
					</Box>
					<Box>
						<Typography variant="subtitle2" color="text.secondary">Ekleyen</Typography>
						<Typography>{idea.createdByUserEmail}</Typography>
					</Box>
				</Stack>
			</Paper>

			{/* Değerlendirme Formu veya Uyarı Mesajı */}
			{alreadyEvaluated ? (
				<Paper sx={{ p: 3 }}>
					<Alert severity="info" sx={{ mb: 2 }}>
						<Typography variant="h6" sx={{ fontWeight: 'bold' }}>
							Bu fikri zaten değerlendirdiniz
						</Typography>
						<Typography variant="body2" sx={{ mt: 1 }}>
							Bu fikir için daha önce bir değerlendirme yaptınız. 
							Fikir detaylarını görüntülemek için aşağıdaki butona tıklayabilirsiniz.
						</Typography>
					</Alert>
					<Stack direction="row" spacing={2}>
						<Button 
							variant="contained" 
							onClick={() => navigate(`/dashboard/ideas/${id}`)}
							size="large"
							sx={{ flex: 1 }}
						>
							Fikir Detaylarını Görüntüle
						</Button>
						<Button 
							variant="outlined" 
							onClick={() => navigate('/dashboard/ideas')}
							size="large"
						>
							Fikirlere Geri Dön
						</Button>
					</Stack>
				</Paper>
			) : (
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
							value={note} 
							onChange={e => setNote(e.target.value)} 
							fullWidth 
							multiline 
							minRows={4}
							placeholder="Fikirin güçlü ve zayıf yönlerini, uygulanabilirlik durumunu ve önerilerinizi yazın..."
							required
						/>
						
						<Stack direction="row" spacing={2}>
							<Button 
								disabled={loading} 
								type="submit" 
								variant="contained" 
								size="large"
								sx={{ flex: 1 }}
							>
								{loading ? 'Kaydediliyor...' : 'Değerlendirmeyi Kaydet'}
							</Button>
							<Button 
								variant="outlined" 
								onClick={() => navigate('/dashboard/ideas')}
								size="large"
							>
								İptal
							</Button>
						</Stack>
					</Stack>
				</Paper>
			)}
		</Stack>
	)
}
