import { useState, useEffect } from 'react'
import { 
	Box, 
	Card, 
	CardContent, 
	Typography, 
	Grid, 
	Button, 
	Stack, 
	Chip,
	Paper,
	Avatar,
	useTheme,
	Container
} from '@mui/material'
import { 
	Lightbulb, 
	Assessment, 
	People, 
	TrendingUp,
	Add,
	Visibility
} from '@mui/icons-material'
import { Link, useNavigate } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type DashboardStats = {
	totalIdeas: number
	totalSuggestions: number
	totalUsers: number
	pendingEvaluations: number
	recentIdeas: Array<{
		id: string
		title: string
		subject: string
		createdAt: string
		createdByUserEmail: string
	}>
	recentSuggestions: Array<{
		id: string
		title: string
		subject: string
		createdAt: string
		createdByUserEmail: string
	}>
}

export default function Dashboard() {
	usePageTitle('Fikir/Öneri Havuzu - Ana Sayfa')
	const navigate = useNavigate()
	const theme = useTheme()
	const [stats, setStats] = useState<DashboardStats>({
		totalIdeas: 0,
		totalSuggestions: 0,
		totalUsers: 0,
		pendingEvaluations: 0,
		recentIdeas: [],
		recentSuggestions: []
	})
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		loadDashboardData()
	}, [])

	async function loadDashboardData() {
		try {
			const ideasRes = await fetchWithAuth('/api/ideas')
			const ideas = ideasRes.ok ? await ideasRes.json() : []

			const suggestionsRes = await fetchWithAuth('/api/suggestions')
			const suggestions = suggestionsRes.ok ? await suggestionsRes.json() : []

			const usersRes = await fetchWithAuth('/api/users')
			const users = usersRes.ok ? await usersRes.json() : []

			setStats({
				totalIdeas: ideas.length,
				totalSuggestions: suggestions.length,
				totalUsers: users.length,
				pendingEvaluations: 0,
				recentIdeas: ideas.slice(0, 3),
				recentSuggestions: suggestions.slice(0, 3)
			})
		} catch (error) {
			console.error('Dashboard data loading error:', error)
		} finally {
			setLoading(false)
		}
	}

	const getSubjectLabel = (subject: string) => {
		const subjectMap: Record<string, string> = {
			'Product': 'Ürün',
			'Service': 'Hizmet',
			'Process': 'Süreç',
			'Technology': 'Teknoloji',
			'Management': 'Yönetim',
			'Other': 'Diğer'
		}
		return subjectMap[subject] || subject
	}

	const getSubjectColor = (subject: string) => {
		const colorMap: Record<string, string> = {
			'Product': 'primary',
			'Service': 'secondary',
			'Process': 'success',
			'Technology': 'info',
			'Management': 'warning',
			'Other': 'default'
		}
		return colorMap[subject] || 'default'
	}

	if (loading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
				<Typography>Yükleniyor...</Typography>
			</Box>
		)
	}

	return (
		<Box sx={{ p: 3 }}>
			<Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
				<Paper sx={{ 
					p: 4, 
					background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`, 
					color: 'white',
					textAlign: 'center',
					width: '100%',
					maxWidth: 1200
				}}>
					<Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
						Fikir/Öneri Havuzu'na Hoş Geldiniz
					</Typography>
					<Typography variant="h6" sx={{ opacity: 0.9 }}>
						Çalışanlarınızın yaratıcı fikirlerini ve önerilerini keşfedin, değerlendirin ve hayata geçirin.
					</Typography>
				</Paper>
			</Container>

			<Container maxWidth="lg" sx={{ mb: 4 }}>
				<Grid container spacing={3} justifyContent="center">
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
							<CardContent>
								<Add sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
								<Typography variant="h6" sx={{ mb: 2 }}>Fikir Oluştur</Typography>
								<Button 
									component={Link} 
									to="/dashboard/ideas/create" 
									variant="contained" 
									fullWidth
								>
									Yeni Fikir
								</Button>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
							<CardContent>
								<Add sx={{ fontSize: 40, color: 'secondary.main', mb: 2 }} />
								<Typography variant="h6" sx={{ mb: 2 }}>Öneri Oluştur</Typography>
								<Button 
									component={Link} 
									to="/dashboard/suggestions/create" 
									variant="contained" 
									color="secondary"
									fullWidth
								>
									Yeni Öneri
								</Button>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
							<CardContent>
								<Visibility sx={{ fontSize: 40, color: 'success.main', mb: 2 }} />
								<Typography variant="h6" sx={{ mb: 2 }}>Fikirleri Görüntüle</Typography>
								<Button 
									component={Link} 
									to="/dashboard/ideas" 
									variant="contained" 
									color="success"
									fullWidth
								>
									Fikirler
								</Button>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
							<CardContent>
								<Assessment sx={{ fontSize: 40, color: 'info.main', mb: 2 }} />
								<Typography variant="h6" sx={{ mb: 2 }}>Önerileri Görüntüle</Typography>
								<Button 
									component={Link} 
									to="/dashboard/suggestions" 
									variant="contained" 
									color="info"
									fullWidth
								>
									Öneriler
								</Button>
							</CardContent>
						</Card>
					</Grid>
				</Grid>
			</Container>

			<Container maxWidth="lg" sx={{ mb: 4 }}>
				<Grid container spacing={3} justifyContent="center">
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ textAlign: 'center' }}>
							<CardContent>
								<Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 2 }}>
									<Lightbulb />
								</Avatar>
								<Typography variant="h4" sx={{ fontWeight: 'bold' }}>
									{stats.totalIdeas}
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Toplam Fikir
								</Typography>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ textAlign: 'center' }}>
							<CardContent>
								<Avatar sx={{ bgcolor: 'secondary.main', mx: 'auto', mb: 2 }}>
									<Assessment />
								</Avatar>
								<Typography variant="h4" sx={{ fontWeight: 'bold' }}>
									{stats.totalSuggestions}
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Toplam Öneri
								</Typography>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ textAlign: 'center' }}>
							<CardContent>
								<Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 2 }}>
									<People />
								</Avatar>
								<Typography variant="h4" sx={{ fontWeight: 'bold' }}>
									{stats.totalUsers}
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Aktif Kullanıcı
								</Typography>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} sm={6} md={3}>
						<Card sx={{ textAlign: 'center' }}>
							<CardContent>
								<Avatar sx={{ bgcolor: 'warning.main', mx: 'auto', mb: 2 }}>
									<TrendingUp />
								</Avatar>
								<Typography variant="h4" sx={{ fontWeight: 'bold' }}>
									{stats.pendingEvaluations}
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Bekleyen Değerlendirme
								</Typography>
							</CardContent>
						</Card>
					</Grid>
				</Grid>
			</Container>

			<Container maxWidth="lg">
				<Grid container spacing={3} justifyContent="center">
					<Grid item xs={12} md={5}>
						<Card>
							<CardContent>
								<Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>
									Son Eklenen Fikirler
								</Typography>
								<Stack spacing={2}>
									{stats.recentIdeas.length > 0 ? (
										stats.recentIdeas.map((idea) => (
											<Paper key={idea.id} sx={{ p: 2, cursor: 'pointer' }} 
												onClick={() => navigate(`/dashboard/ideas/${idea.id}`)}>
												<Stack direction="row" justifyContent="space-between" alignItems="center">
													<Box sx={{ flex: 1 }}>
														<Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
															{idea.title}
														</Typography>
														<Typography variant="body2" color="text.secondary">
															{idea.createdByUserEmail}
														</Typography>
													</Box>
													<Chip 
														label={getSubjectLabel(idea.subject)} 
														color={getSubjectColor(idea.subject) as any}
														size="small"
													/>
												</Stack>
											</Paper>
										))
									) : (
										<Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
											Henüz fikir eklenmemiş
										</Typography>
									)}
								</Stack>
								<Button 
									component={Link} 
									to="/dashboard/ideas" 
									variant="outlined" 
									fullWidth 
									sx={{ mt: 2 }}
								>
									Tüm Fikirleri Görüntüle
								</Button>
							</CardContent>
						</Card>
					</Grid>
					<Grid item xs={12} md={5}>
						<Card>
							<CardContent>
								<Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold', textAlign: 'center' }}>
									Son Eklenen Öneriler
								</Typography>
								<Stack spacing={2}>
									{stats.recentSuggestions.length > 0 ? (
										stats.recentSuggestions.map((suggestion) => (
											<Paper key={suggestion.id} sx={{ p: 2, cursor: 'pointer' }} 
												onClick={() => navigate(`/dashboard/suggestions/${suggestion.id}`)}>
												<Stack direction="row" justifyContent="space-between" alignItems="center">
													<Box sx={{ flex: 1 }}>
														<Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
															{suggestion.title}
														</Typography>
														<Typography variant="body2" color="text.secondary">
															{suggestion.createdByUserEmail}
														</Typography>
													</Box>
													<Chip 
														label={getSubjectLabel(suggestion.subject)} 
														color={getSubjectColor(suggestion.subject) as any}
														size="small"
													/>
												</Stack>
											</Paper>
										))
									) : (
										<Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
											Henüz öneri eklenmemiş
										</Typography>
									)}
								</Stack>
								<Button 
									component={Link} 
									to="/dashboard/suggestions" 
									variant="outlined" 
									fullWidth 
									sx={{ mt: 2 }}
								>
									Tüm Önerileri Görüntüle
								</Button>
							</CardContent>
						</Card>
					</Grid>
				</Grid>
			</Container>
		</Box>
	)
}