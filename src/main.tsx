import { createRoot } from 'react-dom/client'
import App from './app/App'
import './styles/base.css'
import './styles/table.css'
import './styles/features.css'
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    /* El modo en línea sigue disponible. */
  })
}
