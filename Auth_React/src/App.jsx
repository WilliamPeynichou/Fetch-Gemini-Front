import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RegisterForm from './components/registerForm'
import LoginForm from './components/loginForm'
import Profil from './components/Profil'

function App() {
  return (
    <>
      {/* Éléments de fond spatial */}
      <div className="planet-container">
        <div className="planet planet-1"></div>
        <div className="planet planet-2"></div>
        <div className="planet planet-3"></div>
      </div>

      <BrowserRouter>
        <Routes>
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/profil/:id" element={<Profil />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/" element={<LoginForm />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
