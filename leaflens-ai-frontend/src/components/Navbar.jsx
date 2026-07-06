import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Leaf, Sun, Moon, Menu, X, LogOut } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/recognize', label: 'Recognize' },
  { to: '/search', label: 'Search' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/history', label: 'History' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { dark, toggle } = useTheme()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="glass sticky top-0 z-40 border-b border-bark/10 dark:border-mist/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-fern-700 dark:text-chlorophyll">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-fern-600/40 bg-fern-50 dark:bg-moss-soft">
            <Leaf size={16} strokeWidth={2} />
          </span>
          LeafLens <span className="text-bark dark:text-mist/70">AI</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `relative text-sm font-medium transition-colors focus-ring rounded ${
                  isActive
                    ? 'text-fern-700 dark:text-chlorophyll'
                    : 'text-moss/70 hover:text-fern-700 dark:text-mist/70 dark:hover:text-chlorophyll'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-bark/20 hover:bg-fern-50 dark:border-mist/20 dark:hover:bg-moss-soft"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={dark ? 'sun' : 'moon'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid place-items-center"
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </motion.span>
            </AnimatePresence>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <button
                onClick={() => navigate(user.role === 'admin' ? '/admin' : '/profile')}
                className="focus-ring rounded-full border border-fern-600/30 px-3 py-1.5 text-sm font-medium text-fern-700 hover:bg-fern-50 dark:text-chlorophyll dark:hover:bg-moss-soft"
              >
                {user.role === 'admin' ? 'Dashboard' : user.name}
              </button>
              <button
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                aria-label="Log out"
                className="focus-ring grid h-9 w-9 place-items-center rounded-full text-bark hover:text-spore dark:text-mist/70"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="focus-ring hidden rounded-full bg-fern-600 px-4 py-1.5 text-sm font-medium text-parchment hover:bg-fern-700 md:inline-block"
            >
              Sign in
            </Link>
          )}

          <button
            className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-bark/20 lg:hidden dark:border-mist/20"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={16} />
          </button>
        </div>
      </div>

      {/* Mobile drawer per SRS 4.6 */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-moss/40 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
              className="glass fixed right-0 top-0 z-50 h-full w-72 border-l border-bark/15 p-5 dark:border-mist/10 lg:hidden"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-semibold text-moss dark:text-parchment">Menu</span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="focus-ring grid h-8 w-8 place-items-center rounded-full hover:bg-fern-50 dark:hover:bg-moss-soft"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="mt-6 flex flex-col gap-1">
                {links.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `focus-ring rounded px-2 py-2.5 text-sm font-medium ${
                        isActive ? 'text-fern-700 dark:text-chlorophyll' : 'text-moss/80 hover:bg-fern-50 dark:text-mist/80 dark:hover:bg-moss-soft'
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
                {user ? (
                  <>
                    <NavLink
                      to={user.role === 'admin' ? '/admin' : '/profile'}
                      onClick={() => setOpen(false)}
                      className="focus-ring rounded px-2 py-2.5 text-sm font-medium text-fern-700 dark:text-chlorophyll"
                    >
                      {user.role === 'admin' ? 'Dashboard' : 'Profile'}
                    </NavLink>
                    <button
                      onClick={() => {
                        logout()
                        setOpen(false)
                        navigate('/')
                      }}
                      className="focus-ring flex items-center gap-2 rounded px-2 py-2.5 text-left text-sm text-spore"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </>
                ) : (
                  <NavLink
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="focus-ring mt-2 rounded-full bg-fern-600 px-3 py-2.5 text-center text-sm font-semibold text-parchment"
                  >
                    Sign in
                  </NavLink>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
