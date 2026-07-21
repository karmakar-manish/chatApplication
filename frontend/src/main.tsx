import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from "@react-oauth/google"

import './index.css'
import App from './App.tsx'
import { AppProvider } from './context/AppContext.tsx'
import { SocketProvider } from './context/SocketContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId='134102763193-nmdrbkna5nitss3v1ub7botf1t5p4noo.apps.googleusercontent.com'>
      <AppProvider>
        <SocketProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </SocketProvider>
      </AppProvider>
    </GoogleOAuthProvider>

  </StrictMode>,
)
