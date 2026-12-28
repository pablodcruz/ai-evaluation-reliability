// Serve only the production build. Use the API so a test run needs no Vite CLI lock.
import { preview } from 'vite'
await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
