import { useQuery } from '@tanstack/react-query'
import { Trophy, Medal } from 'lucide-react'
import { userApi } from '@/api/user.api'
import { useAuthStore } from '@/store/auth.store'
import { useT } from '@/lib/i18n'

export default function Leaderboard() {
  const { user } = useAuthStore()
  const T = useT()
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: userApi.getLeaderboard,
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
        <h1 className="text-3xl font-bold">{T('lb_title')}</h1>
        <p className="text-gray-400 text-sm mt-2">{T('lb_subtitle')}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u: any, i: number) => {
            const isMe = user?._id === u._id
            return (
              <div key={u._id} className={`card p-4 flex items-center gap-4 ${isMe ? 'ring-2 ring-primary' : ''}`}>
                <div className="w-8 flex items-center justify-center flex-shrink-0">
                  {i === 0 ? <Trophy className="w-5 h-5 text-yellow-500" />
                    : i === 1 ? <Medal className="w-5 h-5 text-gray-400" />
                    : i === 2 ? <Medal className="w-5 h-5 text-amber-600" />
                    : <span className="text-sm text-gray-400 font-bold">{i + 1}</span>
                  }
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {u.avatar
                    ? <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                    : <span className="text-primary font-bold">{u.name?.charAt(0)}</span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {u.name} {isMe && <span className="text-primary text-xs">{T('lb_you')}</span>}
                  </p>
                  {u.streak?.current > 0 && (
                    <p className="text-xs text-orange-500">🔥 {u.streak.current} {T('lb_days')}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-primary">{u.xp.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">XP</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
