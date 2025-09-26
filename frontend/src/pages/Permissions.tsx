import { useState, useEffect } from 'react'
import { Button, Paper, Stack, TextField, Typography, Box, MenuItem, Chip, Divider } from '@mui/material'
import { useSnackbar } from 'notistack'
import { Security, Add, Remove, Person } from '@mui/icons-material'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type User = {
	id: string
	firstName: string
	lastName: string
	email: string
}

const PERMISSIONS = [
	{ code: 'IDEA_EVALUATE', name: 'Fikir Değerlendirme', description: 'Fikirleri değerlendirme yetkisi' },
	{ code: 'SUGGESTION_EVALUATE', name: 'Öneri Değerlendirme', description: 'Önerileri değerlendirme yetkisi' },
	{ code: 'USER_PERMISSION_GRANT', name: 'Kullanıcı Yetkisi Ekleme', description: 'Diğer kullanıcılara yetki verme' },
	{ code: 'USER_PERMISSION_REVOKE', name: 'Kullanıcı Yetkisi Silme', description: 'Diğer kullanıcılardan yetki alma' }
]

export default function PermissionsPage() {
	usePageTitle('Fikir/Öneri Havuzu - Yetki Yönetimi')
	const [userId, setUserId] = useState('')
	const [code, setCode] = useState('IDEA_EVALUATE')
	const [users, setUsers] = useState<User[]>([])
	const [userPermissions, setUserPermissions] = useState<string[]>([])
	const [loading, setLoading] = useState(false)
	const { enqueueSnackbar } = useSnackbar()

	useEffect(() => {
		loadUsers()
	}, [])

	useEffect(() => {
		if (userId) {
			loadUserPermissions(userId)
		} else {
			setUserPermissions([])
		}
	}, [userId])

	async function loadUsers() {
		try {
			const res = await fetchWithAuth('/api/users')
			if (res.ok) {
				const data = await res.json()
				setUsers(data)
			}
		} catch (e) {
			console.error('Kullanıcılar yüklenemedi:', e)
		}
	}

	async function loadUserPermissions(userId: string) {
		try {
			const res = await fetchWithAuth(`/api/users/${userId}/permissions`)
			if (res.ok) {
				const data = await res.json()
				setUserPermissions(data.map((p: any) => p.code))
			} else {
				setUserPermissions([])
			}
		} catch (e) {
			console.error('Kullanıcı yetkileri yüklenemedi:', e)
			setUserPermissions([])
		}
	}

	async function grant() {
		if (!userId || !code) {
			enqueueSnackbar('Lütfen kullanıcı ve yetki seçin', { variant: 'warning' })
			return
		}
		
		setLoading(true)
		try {
			const url = `/api/permissions/grant?userId=${encodeURIComponent(userId)}&permissionCode=${encodeURIComponent(code)}`
			const res = await fetchWithAuth(url, { method: 'POST' })
			if (!res.ok) {
				const errorText = await res.text()
				console.error('Permissions: Grant API error:', errorText)
				throw new Error('Yetki verilemedi')
			}
			enqueueSnackbar('Yetki başarıyla verildi', { variant: 'success' })
			loadUserPermissions(userId)
		} catch (e: any) {
			console.error('Permissions: Grant error:', e)
			enqueueSnackbar(e.message ?? 'Hata', { variant: 'error' })
		} finally {
			setLoading(false)
		}
	}

	async function revoke() {
		if (!userId || !code) {
			enqueueSnackbar('Lütfen kullanıcı ve yetki seçin', { variant: 'warning' })
			return
		}
		
		try {
			const currentUserRes = await fetchWithAuth('/api/users/me')
			if (currentUserRes.ok) {
				const currentUser = await currentUserRes.json()
				if (currentUser.id === userId) {
					enqueueSnackbar('Kendi yetkilerinizi kaldıramazsınız!', { variant: 'error' })
					return
				}
			}
		} catch (e) {
			console.error('Current user check failed:', e)
		}
		
		setLoading(true)
		try {
			const url = `/api/permissions/revoke?userId=${encodeURIComponent(userId)}&permissionCode=${encodeURIComponent(code)}`
			const res = await fetchWithAuth(url, { method: 'POST' })
			if (!res.ok) {
				const errorText = await res.text()
				console.error('Permissions: Revoke API error:', errorText)
				throw new Error('Yetki kaldırılamadı')
			}
			enqueueSnackbar('Yetki başarıyla kaldırıldı', { variant: 'success' })
			loadUserPermissions(userId)
		} catch (e: any) {
			console.error('Permissions: Revoke error:', e)
			enqueueSnackbar(e.message ?? 'Hata', { variant: 'error' })
		} finally {
			setLoading(false)
		}
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
			<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
				Yetki Yönetimi
			</Typography>

			<Paper sx={{ p: 4 }}>
				<Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
					<Security sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
					<Typography variant="h6" sx={{ color: 'primary.main' }}>
						Kullanıcı Yetkilerini Yönet
					</Typography>
				</Box>

				<Stack spacing={3}>
					<TextField 
						select
						label="Kullanıcı Seçin" 
						value={userId} 
						onChange={e => setUserId(e.target.value)} 
						fullWidth 
						required
						variant="outlined"
						helperText="Yetki verilecek veya alınacak kullanıcıyı seçin"
					>
						{users.map(user => (
							<MenuItem key={user.id} value={user.id}>
								<Box sx={{ display: 'flex', alignItems: 'center' }}>
									<Person sx={{ mr: 1, color: 'text.secondary' }} />
									{user.firstName} {user.lastName} ({user.email})
								</Box>
							</MenuItem>
						))}
					</TextField>

					<TextField 
						select
						label="Yetki Türü" 
						value={code} 
						onChange={e => setCode(e.target.value)} 
						fullWidth 
						required
						variant="outlined"
						helperText="Verilecek veya alınacak yetki türünü seçin"
					>
						{PERMISSIONS.map(permission => (
							<MenuItem key={permission.code} value={permission.code}>
								<Box>
									<Typography variant="subtitle2">{permission.name}</Typography>
									<Typography variant="body2" color="text.secondary">
										{permission.description}
									</Typography>
								</Box>
							</MenuItem>
						))}
					</TextField>

					<Divider />

					{userId && (
						<Box>
							<Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>
								🔐 Mevcut Yetkiler
							</Typography>
							{userPermissions.length > 0 ? (
								<Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
									{userPermissions.map(permissionCode => {
										const permission = PERMISSIONS.find(p => p.code === permissionCode)
										return (
											<Chip
												key={permissionCode}
												label={permission?.name || permissionCode}
												color="primary"
												variant="filled"
												size="small"
											/>
										)
									})}
								</Stack>
							) : (
								<Typography variant="body2" color="text.secondary">
									Bu kullanıcının henüz yetkisi bulunmuyor.
								</Typography>
							)}
						</Box>
					)}

					<Divider />

					<Stack direction="row" spacing={2}>
						<Button 
							variant="contained" 
							onClick={grant}
							disabled={loading || !userId || !code}
							startIcon={<Add />}
							color="success"
							size="large"
							sx={{ flex: 1 }}
						>
							{loading ? 'İşleniyor...' : 'Yetki Ver'}
						</Button>
						<Button 
							variant="outlined" 
							onClick={revoke}
							disabled={loading || !userId || !code}
							startIcon={<Remove />}
							color="error"
							size="large"
							sx={{ flex: 1 }}
						>
							{loading ? 'İşleniyor...' : 'Yetki Kaldır'}
						</Button>
					</Stack>
				</Stack>
			</Paper>

			
		</Stack>
	)
}
