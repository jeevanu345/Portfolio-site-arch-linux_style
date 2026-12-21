import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    build: {
        target: 'esnext',
        rolldownOptions: { input: ['index.html', 'workbench.html'] },
    },
    worker: {format:'es'},
    server: {
        proxy: {
            '/api/chat': {
                target: process.env.PORTFOLIO_CHAT_ORIGIN || 'https://jeevanu.com',
                changeOrigin: true,
            },
        },
    },
});
