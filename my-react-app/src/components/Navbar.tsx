// import {HashRouter as Router, Routes, Route} from 'react-router-dom'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext.tsx'

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  // { label: 'Login', to: '/login' }, 
  // {label: 'Register', to: '/register'}
]

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <header className="bg-gray-800 rounded-xl mb-4" >
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <span className="text-2xl font-bold text-yellow-400">Phoneme Lab</span>
        <ul className="flex gap-6 items-center">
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
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <span className="text-sm text-gray-400">{user.email}</span>
                <button
                  onClick={logout}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="text-sm font-medium text-gray-300 hover:text-gray-900">
                  Log in
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Register
                </NavLink>
              </>
            )}
          </div>

        </ul>
      </nav>
    </header>
  )
}

