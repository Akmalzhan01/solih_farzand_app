import { Link } from 'react-router-dom'
import { useT } from '@/lib/i18n'

export default function Footer() {
  const T = useT()
  return (
    <footer className="bg-primary-dark text-white/80 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-bold text-lg text-white mb-3">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                <span className="text-base">📖</span>
              </div>
              Solih Farzand
            </div>
            <p className="text-sm text-white/60 leading-relaxed">{T('footer_desc')}</p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wide">{T('footer_pages')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/courses" className="text-white/60 hover:text-white transition-colors">{T('nav_courses')}</Link></li>
              <li><Link to="/leaderboard" className="text-white/60 hover:text-white transition-colors">{T('nav_leaderboard')}</Link></li>
              <li><Link to="/profile" className="text-white/60 hover:text-white transition-colors">{T('nav_profile')}</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wide">{T('footer_info')}</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>🌐 O'zbek, Русский, Кыргызча</li>
              <li>📚 {T('footer_free_courses')}</li>
              <li>🏆 {T('footer_xp_system')}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">© {new Date().getFullYear()} Solih Farzand. {T('footer_rights')}</p>
          <p className="text-xs text-white/40">{T('footer_quote')}</p>
        </div>
      </div>
    </footer>
  )
}
