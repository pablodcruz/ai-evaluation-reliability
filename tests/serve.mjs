// Serve the exact production build under both a root and a project subdirectory.
import { preview } from 'vite'
const prefix = '/teaching/reliability/'
await preview({
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  plugins: [
    {
      name: 'test-subdirectory',
      configurePreviewServer({ middlewares }) {
        middlewares.use((req, _res, next) => {
          if (req.url?.startsWith(prefix)) req.url = req.url.slice(prefix.length - 1)
          next()
        })
      },
    },
  ],
})
