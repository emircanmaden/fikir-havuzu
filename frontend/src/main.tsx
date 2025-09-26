import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { SnackbarProvider } from 'notistack'
import './index.css'
import App from './App'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Ideas from './pages/Ideas'
import IdeaDetails from './pages/IdeaDetails'
import EvaluateIdea from './pages/EvaluateIdea'
import CreateIdea from './pages/CreateIdea'
import Suggestions from './pages/Suggestions'
import SuggestionDetails from './pages/SuggestionDetails'
import EvaluateSuggestion from './pages/EvaluateSuggestion'
import CreateSuggestion from './pages/CreateSuggestion'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import UsersList from './pages/UsersList'
import UserForm from './pages/UserForm'
import PermissionsPage from './pages/Permissions'
import Profile from './pages/Profile'

const router = createBrowserRouter([
	{ path: '/', element: <App /> },
	{ path: '/login', element: <Login /> },
	{ path: '/register', element: <Register /> },
	{
		path: '/dashboard',
		element: <ProtectedRoute><Layout /></ProtectedRoute>,
		children: [
			{ index: true, element: <Dashboard /> },
			{ path: 'ideas', element: <Ideas /> },
			{ path: 'ideas/:id', element: <IdeaDetails /> },
			{ path: 'ideas/create', element: <CreateIdea /> },
			{ path: 'ideas/:id/evaluate', element: <EvaluateIdea /> },
			{ path: 'suggestions', element: <Suggestions /> },
			{ path: 'suggestions/:id', element: <SuggestionDetails /> },
			{ path: 'suggestions/create', element: <CreateSuggestion /> },
			{ path: 'suggestions/:id/evaluate', element: <EvaluateSuggestion /> },
			{ path: 'users', element: <UsersList /> },
			{ path: 'users/create', element: <UserForm mode='create' /> },
			{ path: 'users/:id/edit', element: <UserForm mode='edit' /> },
			{ path: 'permissions', element: <PermissionsPage /> },
			{ path: 'profile', element: <Profile /> },
		],
	},
])

const theme = createTheme({
	palette: { mode: 'light', primary: { main: '#1976d2' } },
	shape: { borderRadius: 8 },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<SnackbarProvider maxSnack={3} autoHideDuration={2500}>
				<RouterProvider router={router} />
			</SnackbarProvider>
		</ThemeProvider>
	</React.StrictMode>,
)
