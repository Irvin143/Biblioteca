import { BrowserRouter } from 'react-router-dom'
import { ToastProvider } from './components/ToastProvider'
import { Rutas } from './routes/rutas'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Rutas />
      </BrowserRouter>
    </ToastProvider>
  )
}