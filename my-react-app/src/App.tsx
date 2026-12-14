// import { useState } from 'react'
import './App.css'
// import Navbar from './components/Navbar.tsx'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './AuthContext.tsx'
import Home from './pages/home.tsx'
import About from './pages/about.tsx'
import Login from './pages/login.tsx'
import Register from './pages/register.tsx'


function App() {
  // const [count, setCount] = useState(0)

  return (
    <main className="min-h-screen p-4 bg-linear-to-br from-slate-900 via-slate-850 to-slate-800">
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </Router>
      </AuthProvider>
    </main>

  )
}

export default App

// function Profile() {
//   return (
//     <img src={profileImg} alt="My Image" />
//   )
// }