import { useState, useEffect } from 'react'
import { Button, MenuItem, Paper, Stack, TextField, Typography, Box } from '@mui/material'
import { useSnackbar } from 'notistack'
import { usePageTitle } from '../hooks/usePageTitle'
import { fetchWithAuth } from '../utils/auth'

export default function CreateIdea() {
	usePageTitle('Fikir/Öneri Havuzu - Fikir Oluştur')
	const [title, setTitle] = useState('')
	const [subject, setSubject] = useState<'Product' | 'Service' | 'Process'>('Product')
	const [benefit, setBenefit] = useState('')
	const [description, setDescription] = useState('')
	const [files, setFiles] = useState<FileList | null>(null)
	const [loading, setLoading] = useState(false)
	const { enqueueSnackbar } = useSnackbar()

	useEffect(() => {
		const token = localStorage.getItem('accessToken')
		if (token) {
			try {
				const payload = JSON.parse(atob(token.split('.')[1]))
			fetchWithAuth('/api/users/me').then(res => res.json()).then(data => {
				if (data.id) {
					console.log('Kullanıcı ID:', data.id)
				}
			}).catch(console.error)
			} catch (e) {
				console.error('Token parse hatası:', e)
			}
		}
	}, [])

	async function submit(e: React.FormEvent) {
		e.preventDefault()
		setLoading(true)
		try {
			const token = localStorage.getItem('accessToken')
			if (!token) throw new Error('Giriş yapmanız gerekiyor')
			
			const userRes = await fetchWithAuth('/api/users/me')
			if (!userRes.ok) {
				const errorText = await userRes.text()
				console.error('CreateIdea: User API error:', errorText)
				throw new Error('Kullanıcı bilgileri alınamadı')
			}
			const userData = await userRes.json()
			
			const form = new FormData()
			form.append('Title', title)
			form.append('Subject', subject)
			form.append('Benefit', benefit)
			form.append('Description', description)
			form.append('CreatedByUserId', userData.id)
			if (files) Array.from(files).forEach(f => form.append('files', f))
			
			const res = await fetchWithAuth('/api/ideas', {
				method: 'POST',
				body: form,
			})
			if (!res.ok) {
				const errorData = await res.json().catch(() => null)
				console.error('API Error:', errorData)
				throw new Error(errorData?.message || `Kayıt başarısız (${res.status})`)
			}
			enqueueSnackbar('Fikir oluşturuldu', { variant: 'success' })
			
			setTitle('')
			setBenefit('')
			setDescription('')
			setFiles(null)
		} catch (err: any) {
			enqueueSnackbar(err.message ?? 'Hata', { variant: 'error' })
		} finally {
			setLoading(false)
		}
	}

	return (
		<Stack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
			<Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
				Yeni Fikir Oluştur
			</Typography>

			<Paper sx={{ p: 4 }} component="form" onSubmit={submit}>
				<Stack spacing={3}>
					<TextField 
						label="Fikir Başlığı" 
						value={title} 
						onChange={e => setTitle(e.target.value)} 
						fullWidth 
						required
						variant="outlined"
						placeholder="Fikrinizi kısa ve net bir başlıkla özetleyin"
					/>
					
					<TextField 
						select 
						label="Konu Kategorisi" 
						value={subject} 
						onChange={e => setSubject(e.target.value as any)}
						fullWidth
						required
						variant="outlined"
						helperText="Fikrinizin hangi alanla ilgili olduğunu seçin"
					>
						<MenuItem value="Product">🏭 Ürün</MenuItem>
						<MenuItem value="Service">🛠️ Hizmet</MenuItem>
						<MenuItem value="Process">⚙️ Süreç</MenuItem>
					</TextField>
					
					<TextField 
						label="Beklenen Fayda" 
						value={benefit} 
						onChange={e => setBenefit(e.target.value)} 
						fullWidth 
						required
						variant="outlined"
						placeholder="Bu fikrin uygulanmasıyla elde edilecek faydaları açıklayın"
					/>
					
					<TextField 
						label="Detaylı Açıklama" 
						value={description} 
						onChange={e => setDescription(e.target.value)} 
						fullWidth 
						multiline 
						minRows={4}
						required
						variant="outlined"
						placeholder="Fikrinizi detaylı bir şekilde açıklayın. Nasıl çalışacağını, hangi adımların gerekli olduğunu ve neden önemli olduğunu belirtin."
					/>
					
					<Button 
						component="label" 
						variant="outlined" 
						size="large"
						fullWidth
						sx={{ py: 1.5 }}
					>
						📎 Ek Dosya Seç
						<input hidden type="file" multiple onChange={e => setFiles(e.target.files)} />
					</Button>
					
					{files && files.length > 0 && (
						<Paper sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
							<Typography variant="body2">
								✅ {files.length} dosya seçildi
							</Typography>
						</Paper>
					)}
					
					<Button 
						disabled={loading} 
						type="submit" 
						variant="contained" 
						size="large" 
						fullWidth
						sx={{ py: 1.5, mt: 2 }}
					>
						{loading ? 'Kaydediliyor...' : '💡 Fikir Oluştur'}
					</Button>
				</Stack>
			</Paper>
		</Stack>
	)
}
