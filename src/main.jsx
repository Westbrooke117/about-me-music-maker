import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// The Chakra Provider lives inside App so its colour mode can follow the chart's background
createRoot(document.getElementById('root')).render(
    <App />
)
