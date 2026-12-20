import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' keeps it working on GitHub Pages sub-paths
export default defineConfig({ plugins: [react()], base: './' });
