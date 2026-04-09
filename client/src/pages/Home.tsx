import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { useAuthStore } from '@/store/auth.store'
import { t, levelLabel, categoryLabel } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { CATEGORIES, type Course } from '@/types'

function CourseCard({ course }: { course: Course }) {
  const { lang } = useAuthStore()
  return (
    <Link to={`/courses/${course.slug}`} className="card hover:shadow-md transition-all group flex flex-col">
      <div className="h-44 rounded-t-2xl overflow-hidden bg-primary/5">
        {course.thumbnail
          ? <img src={course.thumbnail} alt={t(course.title, lang)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
        }
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
            {categoryLabel(course.category)}
          </span>
          <span className="text-xs text-gray-400">{levelLabel(course.level)}</span>
        </div>
        <h3 className="font-bold text-gray-900 line-clamp-2 flex-1">{t(course.title, lang)}</h3>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">{course.instructor?.name}</span>
          <span className="text-xs font-bold text-amber-600">⭐ {course.totalXp} XP</span>
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const { user, lang } = useAuthStore()
  const T = useT()

  const { data } = useQuery({
    queryKey: ['courses', 'home'],
    queryFn: () => courseApi.getAll({ limit: 8 } as any),
  })

  const courses: Course[] = data?.courses || []
  const streakVal = user ? (typeof user.streak === 'object' ? user.streak.current : user.streak) : 0

  return (
    <div>
      {/* Hero */}
      <section className="bg-primary-dark py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 20px, #fff 20px, #fff 21px)`,
        }} />
        <div className="max-w-3xl mx-auto text-center relative">
          {user ? (
            <>
              <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-sm font-medium px-4 py-2 rounded-full mb-5">
                <span>👋</span> {T('home_welcome')}, {user.name}!
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-5 leading-tight">
                {T('home_continue_learning')}
              </h1>
              <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
                <span className="flex items-center gap-1.5 bg-white/15 text-white font-bold text-sm px-4 py-2 rounded-full">
                  🔥 {streakVal} {T('home_streak_days')}
                </span>
                <span className="flex items-center gap-1.5 bg-white/15 text-white font-bold text-sm px-4 py-2 rounded-full">
                  ⭐ {user.xp.toLocaleString()} XP
                </span>
              </div>
              <Link to="/courses" className="inline-flex items-center gap-2 bg-white text-primary-dark font-bold px-7 py-3.5 rounded-xl hover:bg-white/90 transition-colors shadow-lg">
                {T('home_view_courses')} <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-sm font-medium px-4 py-2 rounded-full mb-5">
                📖 {T('home_madrasa_welcome')}
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-5 leading-tight">
                {T('home_tagline')}{' '}
                <span className="text-green-300">{T('home_everyday')}</span>
              </h1>
              <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
                {T('home_description')}
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-dark font-bold px-7 py-3.5 rounded-xl hover:bg-white/90 transition-colors shadow-lg">
                  {T('home_start_free')} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/courses" className="inline-flex items-center gap-2 border-2 border-white/30 text-white font-bold px-7 py-3.5 rounded-xl hover:bg-white/10 transition-colors">
                  {T('nav_courses')}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Stats strip */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-5 grid grid-cols-3 divide-x divide-gray-100 text-center">
          {[
            { value: '1000+', label: T('home_stats_students'), emoji: '👥' },
            { value: '50+',   label: T('home_stats_courses'),  emoji: '📚' },
            { value: '3',     label: T('home_stats_lang'),     emoji: '🌐' },
          ].map(({ value, label, emoji }) => (
            <div key={label} className="px-4">
              <p className="text-xl font-extrabold text-primary">{emoji} {value}</p>
              <p className="text-gray-400 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Kategoriyalar */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900">{T('home_categories')}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.value}
                to={`/courses?category=${cat.value}`}
                className="card p-4 text-center hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5 transition-all group"
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <p className="text-sm font-bold text-gray-700 group-hover:text-primary transition-colors">
                  {cat.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Kurslar */}
      {courses.length > 0 && (
        <section className="py-12 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-gray-900">{T('home_latest_courses')}</h2>
              <Link to="/courses" className="text-primary text-sm font-bold hover:underline flex items-center gap-1">
                {T('home_see_all')} <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {!user && (
        <section className="py-16 px-4 bg-primary-dark">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold text-white mb-4">{T('home_cta_title')}</h2>
            <p className="text-white/65 mb-8">{T('home_cta_desc')}</p>
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-dark font-bold px-8 py-4 rounded-xl hover:bg-white/90 transition-colors shadow-lg">
              {T('home_cta_btn')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
