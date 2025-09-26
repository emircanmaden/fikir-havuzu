import { AppBar, Box, Button, Container, Toolbar, Typography, Menu, MenuItem, IconButton, Avatar, useMediaQuery, useTheme, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import { AccountCircle, Dashboard, Lightbulb, Add, Assessment, People, Security, Logout, Menu as MenuIcon } from '@mui/icons-material'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function Layout() {
	const navigate = useNavigate()
	const theme = useTheme()
	const isMobile = useMediaQuery(theme.breakpoints.down('md'))
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
	const [mobileOpen, setMobileOpen] = useState(false)
	
	async function logout() {
		try {
			const refreshToken = localStorage.getItem('refreshToken')
			if (refreshToken) {
				await fetch('/api/auth/logout', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ refreshToken })
				})
			}
		} catch (error) {
			console.error('Logout error:', error)
		} finally {
			localStorage.removeItem('accessToken')
			localStorage.removeItem('refreshToken')
			navigate('/login')
		}
	}

	const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget)
	}

	const handleClose = () => {
		setAnchorEl(null)
	}

	const handleDrawerToggle = () => {
		setMobileOpen(!mobileOpen)
	}

	const menuItems = [
		{ text: 'Ana Sayfa', icon: <Dashboard />, path: '/dashboard' },
		{ text: 'Fikirler', icon: <Lightbulb />, path: '/dashboard/ideas' },
		{ text: 'Fikir Oluştur', icon: <Add />, path: '/dashboard/ideas/create' },
		{ text: 'Öneriler', icon: <Lightbulb />, path: '/dashboard/suggestions' },
		{ text: 'Öneri Oluştur', icon: <Add />, path: '/dashboard/suggestions/create' },
		{ text: 'Kullanıcılar', icon: <People />, path: '/dashboard/users' },
		{ text: 'Yetkiler', icon: <Security />, path: '/dashboard/permissions' }
	]

	const drawer = (
		<Box>
			<Toolbar>
				<Typography variant="h6" sx={{ fontWeight: 'bold' }}>
					Fikir/Öneri Havuzu
				</Typography>
			</Toolbar>
			<List>
				{menuItems.map((item) => (
					<ListItem key={item.text} disablePadding>
						<ListItemButton component={Link} to={item.path}>
							<ListItemIcon>{item.icon}</ListItemIcon>
							<ListItemText primary={item.text} />
						</ListItemButton>
					</ListItem>
				))}
			</List>
		</Box>
	)

	return (
		<Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
			<AppBar 
				position="fixed" 
				color="primary" 
				enableColorOnDark 
				sx={{ 
					boxShadow: 2,
					zIndex: theme.zIndex.drawer + 1
				}}
			>
				<Toolbar>
					{isMobile && (
						<IconButton
							color="inherit"
							aria-label="open drawer"
							edge="start"
							onClick={handleDrawerToggle}
							sx={{ mr: 2 }}
						>
							<MenuIcon />
						</IconButton>
					)}
					
					<Typography 
						variant="h6" 
						sx={{ 
							flexGrow: 1, 
							fontWeight: 'bold',
							cursor: 'pointer',
							'&:hover': { opacity: 0.8 }
						}}
						onClick={() => navigate('/dashboard')}
					>
						Fikir/Öneri Havuzu
					</Typography>
					
					{!isMobile && (
						<>
							{menuItems.map((item) => (
								<Button 
									key={item.text}
									color="inherit" 
									component={Link} 
									to={item.path}
									startIcon={item.icon}
									sx={{ mr: 1 }}
								>
									{item.text}
								</Button>
							))}
						</>
					)}

					<IconButton
						size="large"
						aria-label="account of current user"
						aria-controls="menu-appbar"
						aria-haspopup="true"
						onClick={handleMenu}
						color="inherit"
					>
						<AccountCircle />
					</IconButton>
					<Menu
						id="menu-appbar"
						anchorEl={anchorEl}
						anchorOrigin={{
							vertical: 'top',
							horizontal: 'right',
						}}
						keepMounted
						transformOrigin={{
							vertical: 'top',
							horizontal: 'right',
						}}
						open={Boolean(anchorEl)}
						onClose={handleClose}
					>
						<MenuItem onClick={() => { handleClose(); navigate('/dashboard/profile'); }}>
							<Avatar sx={{ width: 24, height: 24, mr: 1 }} />
							Profil
						</MenuItem>
						<MenuItem onClick={() => { handleClose(); logout(); }}>
							<Logout sx={{ mr: 1 }} />
							Çıkış
						</MenuItem>
					</Menu>
				</Toolbar>
			</AppBar>

			{isMobile && (
				<Drawer
					variant="temporary"
					open={mobileOpen}
					onClose={handleDrawerToggle}
					ModalProps={{
						keepMounted: true,
					}}
					sx={{
						display: { xs: 'block', md: 'none' },
						'& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
					}}
				>
					{drawer}
				</Drawer>
			)}

			<Box
				component="main"
				sx={{
					flexGrow: 1,
					p: 3,
					width: { sm: `calc(100% - 0px)` },
					mt: '64px'
				}}
			>
				<Container maxWidth="xl">
					<Outlet />
				</Container>
			</Box>
		</Box>
	)
}
