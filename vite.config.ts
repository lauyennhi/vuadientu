import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Allow both VITE_ and Vercel Supabase integration's NEXT_PUBLIC_ env vars
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
})
