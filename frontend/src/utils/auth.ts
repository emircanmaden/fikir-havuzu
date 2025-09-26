export async function refreshToken(): Promise<string | null> {
	try {
		const refreshToken = localStorage.getItem('refreshToken')
		if (!refreshToken) return null

		const response = await fetch('/api/auth/refresh', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ refreshToken })
		})

		if (!response.ok) {
			localStorage.removeItem('accessToken')
			localStorage.removeItem('refreshToken')
			return null
		}

		const data = await response.json()
		localStorage.setItem('accessToken', data.accessToken)
		return data.accessToken
	} catch (error) {
		console.error('Token refresh error:', error)
		localStorage.removeItem('accessToken')
		localStorage.removeItem('refreshToken')
		return null
	}
}

export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
	const token = localStorage.getItem('accessToken')
	
	const headers: Record<string, string> = {
		...options.headers,
		...(token && { Authorization: `Bearer ${token}` })
	}
	
	if (!(options.body instanceof FormData)) {
		headers['Content-Type'] = 'application/json'
	}

	let response = await fetch(url, { ...options, headers })

	if (response.status === 401) {
		const newToken = await refreshToken()
		if (newToken) {
			headers.Authorization = `Bearer ${newToken}`
			response = await fetch(url, { ...options, headers })
		}
	}

	return response
}
