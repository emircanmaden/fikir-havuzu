import { useEffect, useState } from 'react'
import { Button, Paper, Stack, TextField, Typography, Box, Divider } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useNavigate, useParams } from 'react-router-dom'
import { Person, Save, ArrowBack } from '@mui/icons-material'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

type FormMode = 'create' | 'edit'

export default function UserForm({ mode }: { mode: FormMode }) {
	usePageTitle(mode === 'create' ? 'Fikir/Öneri Havuzu - Yeni Kullanıcı Ekle' : 'Fikir/Öneri Havuzu - Kullanıcı Düzenle')
	const { enqueueSnackbar } = useSnackbar()
	const navigate = useNavigate()
	const params = useParams()
	const userId = params.id

	const [firstName, setFirstName] = useState('')
	const [lastName, setLastName] = useState('')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [employeeNo, setEmployeeNo] = useState('')
	const [nationalId, setNationalId] = useState('')
	const [password, setPassword] = useState('')
	const [isActive, setIsActive] = useState(true)
	const [loading, setLoading] = useState(false)

	useEffect(() => {
		if (mode === 'edit' && userId) {
			load()
		}
		async function load() {
			const res = await fetchWithAuth(`/api/users/${userId}`)
			if (!res.ok) return
			const u = await res.json()
			setFirstName(u.firstName)
			setLastName(u.lastName)
			setEmail(u.email)
			setPhone(u.phone ?? '')
			setEmployeeNo(u.employeeNo)
			setNationalId(u.nationalId)
			setIsActive(u.isActive)
		}
	}, [mode, userId])

	async function submit(e: React.FormEvent) {
		e.preventDefault()
		setLoading(true)
		try {
			if (mode === 'create') {
				const res = await fetchWithAuth('/api/users', {
					method: 'POST',
					body: JSON.stringify({ firstName, lastName, email, phone, employeeNo, nationalId, password })
				})
				if (!res.ok) throw new Error('Kullanıcı oluşturulamadı')
				enqueueSnackbar('Kullanıcı oluşturuldu', { variant: 'success' })
				navigate('/dashboard/users')
			} else {
				const res = await fetchWithAuth(`/api/users/${userId}`, {
					method: 'PUT',
					body: JSON.stringify({ firstName, lastName, email, phone, employeeNo, nationalId, isActive })
				})
				if (!res.ok) throw new Error('Kullanıcı güncellenemedi')
				enqueueSnackbar('Kullanıcı güncellendi', { variant: 'success' })
				navigate('/dashboard/users')
			}
		} catch (e: any) {
			enqueueSnackbar(e.message ?? 'Hata', { variant: 'error' })
		} finally {
			setLoading(false)
		}
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
				<Button 
					variant="outlined" 
					startIcon={<ArrowBack />}
					onClick={() => navigate('/dashboard/users')}
				>
					Geri
				</Button>
				<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
					{mode === 'create' ? 'Yeni Kullanıcı Ekle' : 'Kullanıcı Düzenle'}
				</Typography>
			</Box>

			<Paper sx={{ p: 4 }} component="form" onSubmit={submit}>
				<Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
					<Person sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
					<Typography variant="h6" sx={{ color: 'primary.main' }}>
						Kullanıcı Bilgileri
					</Typography>
				</Box>

				<Stack spacing={3}>
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
						<TextField 
							label="Ad" 
							value={firstName} 
							onChange={e => setFirstName(e.target.value)} 
							fullWidth 
							required 
							variant="outlined"
						/>
						<TextField 
							label="Soyad" 
							value={lastName} 
							onChange={e => setLastName(e.target.value)} 
							fullWidth 
							required 
							variant="outlined"
						/>
					</Stack>
					
					<TextField 
						label="Email Adresi" 
						value={email} 
						onChange={e => setEmail(e.target.value)} 
						type="email" 
						fullWidth 
						required 
						variant="outlined"
					/>
					
					<TextField 
						label="Telefon Numarası" 
						value={phone} 
						onChange={e => setPhone(e.target.value)} 
						fullWidth 
						variant="outlined"
						placeholder="+90 5XX XXX XX XX"
					/>
					
					<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
						<TextField 
							label="Sicil Numarası" 
							value={employeeNo} 
							onChange={e => setEmployeeNo(e.target.value)} 
							fullWidth 
							required 
							variant="outlined"
						/>
						<TextField 
							label="T.C. Kimlik Numarası" 
							value={nationalId} 
							onChange={e => setNationalId(e.target.value)} 
							fullWidth 
							required 
							variant="outlined"
							inputProps={{ maxLength: 11 }}
						/>
					</Stack>
					
					{mode === 'create' && (
						<>
							<Divider />
							<TextField 
								label="Şifre" 
								type="password" 
								value={password} 
								onChange={e => setPassword(e.target.value)} 
								fullWidth
								required 
								variant="outlined"
								helperText="En az 6 karakter olmalıdır"
							/>
						</>
					)}
					
					<Stack direction="row" spacing={2} sx={{ mt: 3 }}>
						<Button 
							disabled={loading} 
							variant="contained" 
							type="submit" 
							size="large"
							startIcon={<Save />}
							sx={{ flex: 1 }}
						>
							{loading ? 'Kaydediliyor...' : mode === 'create' ? 'Kullanıcı Oluştur' : 'Değişiklikleri Kaydet'}
						</Button>
						<Button 
							variant="outlined" 
							onClick={() => navigate('/dashboard/users')}
							size="large"
						>
							İptal
						</Button>
					</Stack>
				</Stack>
			</Paper>
		</Stack>
	)
}
