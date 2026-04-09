import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Flame, Star, BookOpen, Award } from 'lucide-react'
import { enrollmentApi } from '@/api/enrollment.api'
import { useAuthStore } from '@/store/auth.store'
import { t, formatDate } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import type { Enrollment } from '@/types'

export default function Profile() {
  const { user, lang, logout } = useAuthStore()
  const navigate = useNavigate()
  const T = useT()

  const { data: enrollments = [] } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: enrollmentApi.getMyEnrollments,
    enabled: !!user,
  })

  if (!user) {
    navigate('/login')
    return null
  }

  const completed = enrollments.filter((e: Enrollment) => e.isCompleted).length
  const inProgress = enrollments.filter((e: Enrollment) => !e.isCompleted).length

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Profil card */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            {user.avatar
              ? <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
              : <span className="text-3xl font-bold text-primary">{user.name.charAt(0).toUpperCase()}</span>
            }
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate">{user.name}</h1>
            <p className="text-gray-400 text-sm">{user.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium capitalize">
                {user.role === 'student' ? T('profile_student') : user.role}
              </span>
              <span className="text-xs text-gray-400 uppercase">{user.language}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: Star, label: 'XP', value: user.xp.toLocaleString(), color: 'text-yellow-500' },
          { icon: Flame, label: 'Streak', value: `${typeof user.streak === 'object' ? user.streak.current : user.streak} ${T('lb_days')}`, color: 'text-orange-500' },
          { icon: BookOpen, label: T('profile_in_progress'), value: inProgress, color: 'text-blue-500' },
          { icon: Award, label: T('profile_completed'), value: completed, color: 'text-primary' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <Icon className={`w-5 h-5 mx-auto mb-1 ${color}`} />
            <p className="text-lg font-bold">{value}</p>
            <p className="text-xs text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Kurslar */}
      {enrollments.length > 0 && (
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-lg mb-4">{T('profile_my_courses')}</h2>
          <div className="space-y-3">
            {enrollments.map((enrollment: Enrollment) => (
              <div key={enrollment._id} className="flex items-center gap-3 py-2 border-b last:border-0">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {enrollment.course.thumbnail
                    ? <img src={enrollment.course.thumbnail} alt="" className="w-10 h-10 rounded-xl object-cover" />
                    : <BookOpen className="w-5 h-5 text-gray-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{t(enrollment.course.title, lang)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-24">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: `${enrollment.progress}%` }} />
                    </div>
                    <span className="text-xs text-gray-400">{enrollment.progress}%</span>
                  </div>
                </div>
                {enrollment.isCompleted && (
                  <Award className="w-5 h-5 text-primary flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => { logout(); navigate('/') }}
        className="w-full py-3 text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
      >
        {T('profile_logout')}
      </button>
    </div>
  )
}
