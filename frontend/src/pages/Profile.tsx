import { useEffect, useState } from 'react'
import { Box, Button, Paper, Stack, Typography, Chip, Divider, Avatar, Card, CardContent, Rating, Alert } from '@mui/material'
import { Person, Email, Phone, Badge, CalendarToday, RateReview, Star, Visibility } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type User = {
	id: string
	firstName: string
	lastName: string
	email: string
	phone: string
	employeeNo: string
	nationalId: string
	isActive: boolean
	createdAt: string
}

type Permission = {
	code: string
	description: string
}

type EvaluatedIdea = {
	evaluationId: string
	decision: 'Positive' | 'Negative'
	score: number
	note: string
	evaluatedAt: string
	idea: {
		id: string
		title: string
		subject: string
		benefit: string
		description: string
		createdAt: string
		createdByUserEmail: string
		createdByUserName: string
	}
}

type EvaluatedSuggestion = {
	evaluationId: string
	decision: 'Positive' | 'Negative'
	score: number
	note: string
	evaluatedAt: string
	suggestion: {
		id: string
		title: string
		subject: string
		benefit: string
		description: string
		createdAt: string
		createdByUserEmail: string
		createdByUserName: string
	}
}

export default function Profile() {
	usePageTitle('Fikir/Öneri Havuzu - Profil')
	const { enqueueSnackbar } = useSnackbar()
	const navigate = useNavigate()
	const [user, setUser] = useState<User | null>(null)
	const [permissions, setPermissions] = useState<Permission[]>([])
	const [evaluatedIdeas, setEvaluatedIdeas] = useState<EvaluatedIdea[]>([])
	const [evaluatedSuggestions, setEvaluatedSuggestions] = useState<EvaluatedSuggestion[]>([])
	const [loading, setLoading] = useState(true)
	const [evaluatedIdeasLoading, setEvaluatedIdeasLoading] = useState(false)
	const [evaluatedSuggestionsLoading, setEvaluatedSuggestionsLoading] = useState(false)

	useEffect(() => {
		loadProfile()
	}, [])

	useEffect(() => {
		if (user?.id) {
			loadEvaluatedIdeas()
			loadEvaluatedSuggestions()
		}
	}, [user?.id])

	async function loadProfile() {
		setLoading(true)
		try {
			const userRes = await fetchWithAuth('/api/users/me')
			if (!userRes.ok) {
				const errorText = await userRes.text()
				console.error('Profile: User API error:', errorText)
				throw new Error('Kullanıcı bilgileri alınamadı')
			}
			const userData = await userRes.json()
			setUser(userData)

			const permissionsRes = await fetchWithAuth(`/api/users/${userData.id}/permissions`)
			if (permissionsRes.ok) {
				const permissionsData = await permissionsRes.json()
				setPermissions(permissionsData)
			}
		} catch (err: any) {
			enqueueSnackbar(err.message ?? 'Profil yüklenemedi', { variant: 'error' })
		} finally {
			setLoading(false)
		}
	}

	async function loadEvaluatedIdeas() {
		if (!user?.id) return
		setEvaluatedIdeasLoading(true)
		try {
			const res = await fetchWithAuth(`/api/users/${user.id}/evaluated-ideas`)
			if (res.ok) {
				const data = await res.json()
				const convertedData = data.map((item: any) => ({
					...item,
					decision: item.decision === 1 ? 'Positive' : 'Negative'
				}))
				setEvaluatedIdeas(convertedData)
			}
		} catch (error) {
			console.error('Değerlendirilen fikirler yüklenemedi:', error)
		} finally {
			setEvaluatedIdeasLoading(false)
		}
	}

	async function loadEvaluatedSuggestions() {
		if (!user?.id) return
		setEvaluatedSuggestionsLoading(true)
		try {
			const res = await fetchWithAuth(`/api/users/${user.id}/evaluated-suggestions`)
			if (res.ok) {
				const data = await res.json()
				const convertedData = data.map((item: any) => ({
					...item,
					decision: item.decision === 1 ? 'Positive' : 'Negative'
				}))
				setEvaluatedSuggestions(convertedData)
			}
		} catch (error) {
			console.error('Değerlendirilen öneriler yüklenemedi:', error)
		} finally {
			setEvaluatedSuggestionsLoading(false)
		}
	}

	if (loading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
				<Typography>Yükleniyor...</Typography>
			</Box>
		)
	}

	if (!user) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
				<Typography>Profil bulunamadı</Typography>
			</Box>
		)
	}

	const getPermissionLabel = (code: string) => {
		switch (code) {
			case 'IDEA_EVALUATE': return 'Fikir Değerlendirme'
			case 'SUGGESTION_EVALUATE': return 'Öneri Değerlendirme'
			case 'USER_PERMISSION_GRANT': return 'Kullanıcı Yetkisi Ekleme'
			case 'USER_PERMISSION_REVOKE': return 'Kullanıcı Yetkisi Silme'
			default: return code
		}
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 1200, mx: 'auto' }}>
			<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
				👤 Profil Bilgileri
			</Typography>

			<Paper sx={{ p: 4, boxShadow: 2 }}>
				<Stack spacing={3}>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
						<Avatar sx={{ width: 80, height: 80, fontSize: '2rem', bgcolor: 'primary.main' }}>
							{user.firstName[0]}{user.lastName[0]}
						</Avatar>
						<Box>
							<Typography variant="h5" sx={{ fontWeight: 'bold' }}>
								{user.firstName} {user.lastName}
							</Typography>
							<Typography variant="body1" color="text.secondary">
								{user.email}
							</Typography>
							<Chip
								label={user.isActive ? 'Aktif' : 'Pasif'}
								color={user.isActive ? 'success' : 'error'}
								size="small"
								sx={{ mt: 1 }}
							/>
						</Box>
					</Box>

					<Divider />

					<Box>
						<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>
							📋 Kişisel Bilgiler
						</Typography>
						<Stack spacing={2}>
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
								<Email color="action" />
								<Box>
									<Typography variant="body2" color="text.secondary">E-posta</Typography>
									<Typography variant="body1" sx={{ fontWeight: 'medium' }}>{user.email}</Typography>
								</Box>
							</Box>
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
								<Phone color="action" />
								<Box>
									<Typography variant="body2" color="text.secondary">Telefon</Typography>
									<Typography variant="body1" sx={{ fontWeight: 'medium' }}>{user.phone || 'Belirtilmemiş'}</Typography>
								</Box>
							</Box>
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
								<Badge color="action" />
								<Box>
									<Typography variant="body2" color="text.secondary">Sicil No</Typography>
									<Typography variant="body1" sx={{ fontWeight: 'medium' }}>{user.employeeNo}</Typography>
								</Box>
							</Box>
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
								<Person color="action" />
								<Box>
									<Typography variant="body2" color="text.secondary">T.C. Kimlik No</Typography>
									<Typography variant="body1" sx={{ fontWeight: 'medium' }}>{user.nationalId}</Typography>
								</Box>
							</Box>
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
								<CalendarToday color="action" />
								<Box>
									<Typography variant="body2" color="text.secondary">Kayıt Tarihi</Typography>
									<Typography variant="body1" sx={{ fontWeight: 'medium' }}>
										{new Date(user.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}
									</Typography>
								</Box>
							</Box>
						</Stack>
					</Box>

					<Divider />

					<Box>
						<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>
							🔐 Yetkiler
						</Typography>
						{permissions.length > 0 ? (
							<Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
								{permissions.map(permission => (
									<Chip
										key={permission.code}
										label={getPermissionLabel(permission.code)}
										color="primary"
										variant="outlined"
										size="small"
									/>
								))}
							</Stack>
						) : (
							<Typography variant="body2" color="text.secondary">
								Henüz yetki atanmamış.
							</Typography>
						)}
					</Box>
				</Stack>
			</Paper>

			{/* Değerlendirilen Fikirler ve Öneriler yan yana */}
			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>

				{/* Değerlendirilen Fikirler */}
				<Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
					<Stack spacing={3}>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
							<RateReview color="primary" />
							<Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
								Değerlendirdiğim Fikirler ({evaluatedIdeas.length})
							</Typography>
						</Box>

						{evaluatedIdeasLoading ? (
							<Typography>Değerlendirilen fikirler yükleniyor...</Typography>
						) : evaluatedIdeas.length === 0 ? (
							<Alert severity="info">Henüz hiçbir fikir değerlendirmemişsiniz.</Alert>
						) : (
							<Stack spacing={2}>
								{evaluatedIdeas.map((item) => (
									<Card key={item.evaluationId} variant="outlined" sx={{ p: 2 }}>
										<CardContent sx={{ p: 0 }}>
											<Stack spacing={2}>
												<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
													<Box sx={{ flex: 1 }}>
														<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>{item.idea.title}</Typography>
														<Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
															Oluşturan: {item.idea.createdByUserName} ({item.idea.createdByUserEmail})
														</Typography>
														<Typography variant="body2" color="text.secondary">
															Oluşturulma: {new Date(item.idea.createdAt).toLocaleDateString('tr-TR')}
														</Typography>
													</Box>
													<Box sx={{ textAlign: 'right' }}>
														<Chip
															label={item.decision === 'Positive' ? '✅ Olumlu' : '❌ Olumsuz'}
															color={item.decision === 'Positive' ? 'success' : 'error'}
															variant="outlined"
															size="small"
															sx={{ mb: 1 }}
														/>
														<Typography variant="body2" color="text.secondary">
															{new Date(item.evaluatedAt).toLocaleDateString('tr-TR')}
														</Typography>
													</Box>
												</Box>
												<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
													<Star color="warning" />
													<Rating value={item.score} readOnly size="small" />
													<Typography variant="body2" color="text.secondary">({item.score}/10)</Typography>
												</Box>
												{item.note && (
													<Box>
														<Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Değerlendirme Notum:</Typography>
														<Typography variant="body1" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap', backgroundColor: 'grey.50', p: 2, borderRadius: 1, fontSize: '0.9rem' }}>
															{item.note}
														</Typography>
													</Box>
												)}
												<Box sx={{ display: 'flex', gap: 1, pt: 1 }}>
													<Button size="small" startIcon={<Visibility />} onClick={() => navigate(`/dashboard/ideas/${item.idea.id}`)} variant="outlined">
														Fikri Görüntüle
													</Button>
												</Box>
											</Stack>
										</CardContent>
									</Card>
								))}
							</Stack>
						)}
					</Stack>
				</Paper>

				{/* Değerlendirilen Öneriler */}
				<Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
					<Stack spacing={3}>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
							<RateReview color="secondary" />
							<Typography variant="h5" sx={{ fontWeight: 'bold', color: 'secondary.main' }}>
								Değerlendirdiğim Öneriler ({evaluatedSuggestions.length})
							</Typography>
						</Box>

						{evaluatedSuggestionsLoading ? (
							<Typography>Değerlendirilen öneriler yükleniyor...</Typography>
						) : evaluatedSuggestions.length === 0 ? (
							<Alert severity="info">Henüz hiçbir öneri değerlendirmemişsiniz.</Alert>
						) : (
							<Stack spacing={2}>
								{evaluatedSuggestions.map((item) => (
									<Card key={item.evaluationId} variant="outlined" sx={{ p: 2 }}>
										<CardContent sx={{ p: 0 }}>
											<Stack spacing={2}>
												<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
													<Box sx={{ flex: 1 }}>
														<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>{item.suggestion.title}</Typography>
														<Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
															Oluşturan: {item.suggestion.createdByUserName} ({item.suggestion.createdByUserEmail})
														</Typography>
														<Typography variant="body2" color="text.secondary">
															Oluşturulma: {new Date(item.suggestion.createdAt).toLocaleDateString('tr-TR')}
														</Typography>
													</Box>
													<Box sx={{ textAlign: 'right' }}>
														<Chip
															label={item.decision === 'Positive' ? '✅ Olumlu' : '❌ Olumsuz'}
															color={item.decision === 'Positive' ? 'success' : 'error'}
															variant="outlined"
															size="small"
															sx={{ mb: 1 }}
														/>
														<Typography variant="body2" color="text.secondary">
															{new Date(item.evaluatedAt).toLocaleDateString('tr-TR')}
														</Typography>
													</Box>
												</Box>
												<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
													<Star color="warning" />
													<Rating value={item.score} readOnly size="small" />
													<Typography variant="body2" color="text.secondary">({item.score}/10)</Typography>
												</Box>
												{item.note && (
													<Box>
														<Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Değerlendirme Notum:</Typography>
														<Typography variant="body1" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap', backgroundColor: 'grey.50', p: 2, borderRadius: 1, fontSize: '0.9rem' }}>
															{item.note}
														</Typography>
													</Box>
												)}
												<Box sx={{ display: 'flex', gap: 1, pt: 1 }}>
													<Button size="small" startIcon={<Visibility />} onClick={() => navigate(`/dashboard/suggestions/${item.suggestion.id}`)} variant="outlined" color="secondary">
														Öneriyi Görüntüle
													</Button>
												</Box>
											</Stack>
										</CardContent>
									</Card>
								))}
							</Stack>
						)}
					</Stack>
				</Paper>

			</Box>
		</Stack>
	)
}
