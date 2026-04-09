import { useQuery } from '@tanstack/react-query'
import { Trophy, Medal } from 'lucide-react'
import { userApi } from '@/api/user.api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function Leaderboard() {
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: userApi.getLeaderboard,
  })

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />
    if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />
    return <span className="w-5 h-5 flex items-center justify-center text-sm text-gray-500 font-medium">{index + 1}</span>
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reyting</h1>
        <p className="text-gray-500 text-sm mt-1">Top 50 o'quvchi XP bo'yicha</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            O'quvchilar reytingi
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Yuklanmoqda...</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Ma'lumot yo'q</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user: any, index: number) => (
                <div
                  key={user._id}
                  className={`flex items-center gap-4 px-6 py-3 ${index < 3 ? 'bg-yellow-50/40' : ''}`}
                >
                  <div className="w-7 flex items-center justify-center flex-shrink-0">
                    {getRankIcon(index)}
                  </div>

                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <span className="text-primary font-semibold text-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{user.name}</p>
                    <p className="text-gray-400 text-xs truncate">{user.email}</p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="font-bold text-primary text-sm">{user.xp.toLocaleString()} XP</p>
                      {user.streak?.current > 0 && (
                        <p className="text-xs text-orange-500">🔥 {user.streak.current} kun</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {user.language?.toUpperCase() || 'UZ'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
