import { useEffect, useState } from 'react'
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Stack, TextField, Button, Typography, IconButton, Chip, Box, MenuItem } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { Visibility, Edit, Add, Search } from '@mui/icons-material'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type Idea = {
	id: string
	title: string
	subject: string
	benefit: string
	description?: string
	createdAt: string
	createdByUserId: string
	createdByUserEmail?: string
}

export default function Ideas() {
	usePageTitle('Fikir/Öneri Havuzu - Fikirler')
	const [ideas, setIdeas] = useState<Idea[]>([])
	const [q, setQ] = useState('')
	const [subjectFilter, setSubjectFilter] = useState<string>('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const navigate = useNavigate()

	async function load() {
		setLoading(true)
		setError(null)
		try {
			let url = '/api/ideas?'
			const params = new URLSearchParams()
			if (q) params.append('title', q)
			if (subjectFilter) params.append('subject', subjectFilter)
			url += params.toString()
			
			const res = await fetchWithAuth(url)
			if (!res.ok) throw new Error('Liste alınamadı')
			const data = await res.json()
			setIdeas(data.items ?? data)
		} catch (err: any) {
			setError(err.message ?? 'Hata')
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		load()
	}, [q, subjectFilter])

	const getSubjectLabel = (subject: string) => {
		switch (subject) {
			case 'Product': return 'Ürün'
			case 'Service': return 'Hizmet'
			case 'Process': return 'Süreç'
			default: return subject
		}
	}

	const filteredIdeas = ideas.filter(idea => {
		const matchesSearch = !q || 
			idea.title.toLowerCase().includes(q.toLowerCase()) ||
			idea.benefit.toLowerCase().includes(q.toLowerCase()) ||
			idea.description?.toLowerCase().includes(q.toLowerCase()) ||
			idea.createdByUserEmail?.toLowerCase().includes(q.toLowerCase())
		
		const matchesSubject = !subjectFilter || idea.subject === subjectFilter
		
		return matchesSearch && matchesSubject
	})

	return (
		<Stack spacing={3}>
			<Box sx={{ 
				display: 'flex', 
				justifyContent: 'space-between', 
				alignItems: 'center', 
				flexWrap: 'wrap', 
				gap: 2,
				flexDirection: { xs: 'column', sm: 'row' }
			}}>
				<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', textAlign: { xs: 'center', sm: 'left' } }}>
					💡 Fikirler
				</Typography>
				<Button 
					onClick={() => navigate('/dashboard/ideas/create')} 
					variant="contained" 
					startIcon={<Add />}
					sx={{ px: 3, py: 1.5, minWidth: 150 }}
				>
					Yeni Fikir
				</Button>
			</Box>
			
			<Paper sx={{ p: { xs: 2, sm: 3 } }}>
				<Stack spacing={2}>
					<Stack 
						direction={{ xs: 'column', sm: 'row' }} 
						spacing={2} 
						alignItems="center"
						sx={{ flexWrap: 'wrap' }}
					>
						<TextField 
							size="small" 
							placeholder="Fikir ara..." 
							value={q} 
							onChange={e => setQ(e.target.value)}
							sx={{ minWidth: { xs: '100%', sm: 300 }, flex: 1 }}
							InputProps={{
								startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
							}}
						/>
						<TextField 
							select
							size="small"
							label="Konu Filtresi"
							value={subjectFilter}
							onChange={e => setSubjectFilter(e.target.value)}
							sx={{ minWidth: { xs: '100%', sm: 150 } }}
						>
							<MenuItem value="">Tümü</MenuItem>
							<MenuItem value="Product">🏭 Ürün</MenuItem>
							<MenuItem value="Service">🛠️ Hizmet</MenuItem>
							<MenuItem value="Process">⚙️ Süreç</MenuItem>
						</TextField>
					</Stack>
					{(q || subjectFilter) && (
						<Stack direction="row" spacing={1} alignItems="center">
							<Typography variant="body2" color="text.secondary">
								Filtreler:
							</Typography>
							{q && (
								<Chip 
									label={`Arama: "${q}"`} 
									size="small" 
									onDelete={() => setQ('')}
									color="primary"
									variant="outlined"
								/>
							)}
							{subjectFilter && (
								<Chip 
									label={`Konu: ${getSubjectLabel(subjectFilter)}`} 
									size="small" 
									onDelete={() => setSubjectFilter('')}
									color="secondary"
									variant="outlined"
								/>
							)}
						</Stack>
					)}
				</Stack>
			</Paper>

			{error && (
				<Paper sx={{ p: 2, bgcolor: 'error.light' }}>
					<Typography color="error">{error}</Typography>
				</Paper>
			)}

			<Box sx={{ display: { xs: 'none', md: 'block' } }}>
				<TableContainer component={Paper} sx={{ boxShadow: 2, width: '100%', overflowX: 'auto' }}>
					<Table sx={{ minWidth: 650 }}>
						<TableHead sx={{ bgcolor: 'primary.main' }}>
							<TableRow>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Başlık</TableCell>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Konu</TableCell>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fayda</TableCell>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Ekleyen</TableCell>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tarih</TableCell>
								<TableCell sx={{ color: 'white', fontWeight: 'bold' }}>İşlemler</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{ideas.length === 0 ? (
								<TableRow>
									<TableCell colSpan={6} align="center" sx={{ py: 4 }}>
										<Typography color="text.secondary">
											{loading ? 'Yükleniyor...' : 
											 (q || subjectFilter) ? 'Filtre kriterlerine uygun fikir bulunamadı' : 
											 'Henüz fikir bulunmuyor'}
										</Typography>
									</TableCell>
								</TableRow>
							) : (
								ideas.map(i => (
									<TableRow key={i.id} hover>
										<TableCell>
											<Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
												{i.title}
											</Typography>
										</TableCell>
										<TableCell>
											<Chip 
												label={getSubjectLabel(i.subject)} 
												color="primary" 
												variant="outlined" 
												size="small"
											/>
										</TableCell>
										<TableCell>
											<Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
												{i.benefit}
											</Typography>
										</TableCell>
										<TableCell>{i.createdByUserEmail ?? '-'}</TableCell>
										<TableCell>
											<Typography variant="body2" color="text.secondary">
												{new Date(i.createdAt).toLocaleDateString('tr-TR')}
											</Typography>
										</TableCell>
										<TableCell>
											<Stack direction="row" spacing={1}>
												<IconButton 
													size="small" 
													color="primary"
													onClick={() => navigate(`/dashboard/ideas/${i.id}/evaluate`)}
													title="Değerlendir"
												>
													<Edit />
												</IconButton>
												<IconButton 
													size="small" 
													color="info"
													onClick={() => navigate(`/dashboard/ideas/${i.id}`)}
													title="Detayları Görüntüle"
												>
													<Visibility />
												</IconButton>
											</Stack>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</Box>

			<Stack spacing={2} sx={{ display: { xs: 'flex', md: 'none' } }}>
				{ideas.length === 0 ? (
					<Paper sx={{ p: 2, textAlign: 'center' }}>
						<Typography color="text.secondary">
							{loading ? 'Yükleniyor...' : 'Henüz fikir bulunmuyor'}
						</Typography>
					</Paper>
				) : (
					ideas.map(i => (
						<Paper key={i.id} sx={{ p: 2 }}>
							<Typography variant="subtitle1" fontWeight="bold">{i.title}</Typography>
							<Chip 
								label={getSubjectLabel(i.subject)} 
								color="primary" 
								size="small"
								sx={{ my: 1 }}
							/>
							<Typography variant="body2" color="text.secondary">{i.benefit}</Typography>
							<Typography variant="caption" display="block" sx={{ mt: 1 }}>
								{new Date(i.createdAt).toLocaleDateString('tr-TR')} • {i.createdByUserEmail ?? '-'}
							</Typography>
							<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
								<IconButton size="small" color="primary" onClick={() => navigate(`/dashboard/ideas/${i.id}/evaluate`)}>
									<Edit />
								</IconButton>
								<IconButton size="small" color="info" onClick={() => navigate(`/dashboard/ideas/${i.id}`)}>
									<Visibility />
								</IconButton>
							</Stack>
						</Paper>
					))
				)}
			</Stack>
		</Stack>
	)
}
