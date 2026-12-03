import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { offlinerServiceWorker } from './vite-plugins/offlinerServiceWorker.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    offlinerServiceWorker(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Third-party code changes rarely: its own chunk stays cached
            // across deployments of the game code.
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'vendor', test: /^(?!.*[\\/]jsqr[\\/]).*node_modules/ },
          ],
        },
      },
    },
  },
})
