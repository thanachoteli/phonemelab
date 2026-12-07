// import {HashRouter as Router, Routes, Route} from 'react-router-dom'
import {NavLink} from 'react-router-dom'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
]

export default function Navbar() {
  return (
    <header className="bg-gray-800 rounded-xl mb-4" >
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <span className="text-2xl font-bold text-yellow-400">Phoneme Lab</span>
        <ul className="flex gap-6">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  isActive
                    ? 'font-semibold text-yellow-400'
                    : 'text-white hover:text-yellow-400'
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}