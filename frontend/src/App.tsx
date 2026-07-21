import { Routes, Route } from 'react-router-dom'

import './App.css'
import ChatPage from './pages/ChatPage'
import LoginPage from './pages/LoginPage'
import VerifyPage from './pages/VerifyPage'
import Loading from './components/Loading'
import ProfilePage from './pages/ProfilePage'

function App() {


  return <>
    <Routes>
      <Route path='/' element={<LoginPage />} />
      <Route path='/verify' element={<VerifyPage />} />
      <Route path='/chat' element={<ChatPage />} />
      <Route path='/loading' element={<Loading />} />
      <Route path='/profile' element={<ProfilePage/>}/>

    </Routes>
  </>
}

export default App
