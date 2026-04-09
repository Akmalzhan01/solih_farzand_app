import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Trophy, User, LogOut, LogIn, BookOpen, Menu, X } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { useT } from '@/lib/i18n'
import type { Lang } from '@/types'

const LANGS: { value: Lang; label: string; flag: string }[] = [
  { value: 'uz', label: "O'zbek", flag: '🇺🇿' },
  { value: 'ru', label: 'Русский', flag: '🇷🇺' },
  { value: 'ky', label: 'Кыргызча', flag: '🇰🇬' },
]

export default function Navbar() {
  const { user, logout, lang, setLang } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const T = useT()
  const [menuOpen, setMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const currentLang = LANGS.find(l => l.value === lang) ?? LANGS[0]

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const streakVal = user
    ? typeof user.streak === 'object' ? user.streak.current : user.streak
    : 0

  const navLinks = [
    { to: '/courses',     label: T('nav_courses'),     icon: BookOpen },
    { to: '/leaderboard', label: T('nav_leaderboard'), icon: Trophy },
  ]

  return (
    <header className="bg-primary-dark sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-white">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
            <span className="text-base leading-none">📖</span>
          </div>
          <span>Solih Farzand</span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const active = location.pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  active ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Language switcher */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen(o => !o)}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <span>{currentLang.flag}</span>
              <span className="hidden sm:inline">{currentLang.label}</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50 min-w-[140px]">
                {LANGS.map(l => (
                  <button
                    key={l.value}
                    onClick={() => { setLang(l.value); setLangOpen(false) }}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50 ${
                      lang === l.value ? 'text-primary bg-primary/5' : 'text-gray-700'
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <span className="flex items-center gap-1 bg-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  ⭐ {user.xp.toLocaleString()} XP
                </span>
                {streakVal > 0 && (
                  <span className="flex items-center gap-1 bg-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    🔥 {streakVal}
                  </span>
                )}
              </div>

              <Link
                to="/profile"
                className="w-9 h-9 rounded-full border-2 border-white/30 overflow-hidden flex items-center justify-center bg-white/15 hover:border-white/60 transition-colors"
              >
                {user.avatar
                  ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  : <span className="text-white font-bold text-sm">{user.name.charAt(0).toUpperCase()}</span>
                }
              </Link>

              <button
                onClick={handleLogout}
                className="hidden md:flex text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                title={T('nav_logout')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 bg-white text-primary-dark font-bold text-sm px-4 py-2 rounded-lg hover:bg-white/90 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              {T('nav_login')}
            </Link>
          )}

          <button
            className="md:hidden text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-primary-dark border-t border-white/10 px-4 py-3 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          {user && (
            <>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <User className="w-4 h-4" />
                {T('nav_profile')}
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-300 hover:text-red-200 hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                {T('nav_logout')}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  )
}
