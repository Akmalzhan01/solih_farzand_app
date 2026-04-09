import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { useAuthStore } from '@/store/auth.store'
import { t, levelLabel, categoryLabel } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { CATEGORIES, LEVELS, type Course } from '@/types'

function CourseCard({ course }: { course: Course }) {
  const { lang } = useAuthStore()
  return (
    <Link to={`/courses/${course.slug}`} className="card hover:shadow-md transition-shadow group flex flex-col">
      <div className="h-44 rounded-t-2xl overflow-hidden bg-gray-100">
        {course.thumbnail
          ? <img src={course.thumbnail} alt={t(course.title, lang)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-4xl">📚</div>
        }
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full">
            {categoryLabel(course.category)}
          </span>
          <span className="text-xs text-gray-400">{levelLabel(course.level)}</span>
        </div>
        <h3 className="font-bold text-gray-900 line-clamp-2 flex-1">{t(course.title, lang)}</h3>
        <p className="text-xs text-gray-500 line-clamp-2 mt-1">{t(course.description, lang)}</p>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">{course.instructor?.name}</span>
          <span className="text-xs font-semibold text-primary">⚡ {course.totalXp} XP</span>
        </div>
      </div>
    </Link>
  )
}

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const T = useT()

  const category = searchParams.get('category') || ''
  const level = searchParams.get('level') || ''

  const { data, isLoading } = useQuery({
    queryKey: ['courses', category, level, search],
    queryFn: () => courseApi.getAll({ category: category || undefined, level: level || undefined, search: search || undefined }),
  })

  const courses: Course[] = data?.courses || []

  const setFilter = (key: string, val: string) => {
    const p = new URLSearchParams(searchParams)
    if (val) p.set(key, val)
    else p.delete(key)
    setSearchParams(p)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden mb-10 bg-gradient-to-br from-primary to-emerald-600 text-white px-8 py-12">
        <span className="absolute -top-6 -right-6 text-[200px] leading-none opacity-[0.07] select-none pointer-events-none rotate-12">📚</span>
        <span className="absolute bottom-0 left-6 text-[120px] leading-none opacity-[0.07] select-none pointer-events-none">🌙</span>
        <div className="relative z-10">
          <p className="text-xs font-semibold text-white/60 tracking-widest uppercase mb-2">Solih Farzand</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 leading-snug whitespace-pre-line">
            {T('courses_banner_title')}
          </h1>
          <p className="text-white/80 max-w-md leading-relaxed">{T('courses_banner_desc')}</p>
          <div className="flex flex-wrap gap-4 mt-6">
            <div className="bg-white/15 rounded-2xl px-4 py-2 text-center">
              <p className="text-lg font-extrabold">{courses.length > 0 ? `${courses.length}+` : '✦'}</p>
              <p className="text-xs text-white/70">{T('nav_courses')}</p>
            </div>
            <div className="bg-white/15 rounded-2xl px-4 py-2 text-center">
              <p className="text-lg font-extrabold">⭐</p>
              <p className="text-xs text-white/70">{T('courses_xp_system')}</p>
            </div>
            <div className="bg-white/15 rounded-2xl px-4 py-2 text-center">
              <p className="text-lg font-extrabold">🆓</p>
              <p className="text-xs text-white/70">{T('courses_free')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtrlar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-10"
            placeholder={T('courses_search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="input max-w-xs"
          value={category}
          onChange={(e) => setFilter('category', e.target.value)}
        >
          <option value="">{T('courses_all_categories')}</option>
          {CATEGORIES.map(c => (
            <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
          ))}
        </select>

        <select
          className="input max-w-xs"
          value={level}
          onChange={(e) => setFilter('level', e.target.value)}
        >
          <option value="">{T('courses_all_levels')}</option>
          {LEVELS.map(l => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-t-2xl" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-4">🔍</p>
          <p className="font-semibold">{T('courses_not_found')}</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{courses.length} {T('courses_found')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
