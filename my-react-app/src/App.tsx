// import { useState } from 'react'
import './App.css'
// import Navbar from './components/Navbar.tsx'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import Home from './pages/home.tsx'
import About from './pages/about.tsx'


function App() {
  // const [count, setCount] = useState(0)

  return (
    // <div className="bg-linear-to-br from-slate-900 via-slate-900 to-slate-800 text-white">

    <main className="min-h-screen p-4 bg-linear-to-br from-slate-900 via-slate-850 to-slate-800">
      <Router>
      <Routes>
        <Route path="/" element={ <Home/> }/>
        <Route path="/about" element={ <About/> } />
      </Routes>
    </Router>
    </main>
    
  )
}

export default App

// function Profile() {
//   return (
//     <img src={profileImg} alt="My Image" />
//   )
// }