import { BrowserRouter } from 'react-router-dom';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import '@mantine/carousel/styles.css';
import '@mantine/core/styles.css';
// import '@mantine/dates/styles.css';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
