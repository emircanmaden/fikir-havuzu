import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiTarget = 'http://localhost:5263'

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173,
		proxy: {
			'/api': {
				target: apiTarget,
				changeOrigin: true,
				secure: false,
			},
			'/swagger': {
				target: apiTarget,
				changeOrigin: true,
				secure: false,
			},
		},
	},
})
