import { useQuery } from '@tanstack/react-query'
import { Users, BookOpen, GraduationCap, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { userApi } from '@/api/user.api'
import { courseApi } from '@/api/course.api'
import { formatDate } from '@/lib/utils'
import { Course, User } from '@/types'

export default function Dashboard() {
  const { data: usersData } = useQuery({
    queryKey: ['users-all'],
    queryFn: () => userApi.getAll({ limit: 100 }),
  })

  const { data: coursesData } = useQuery({
    queryKey: ['courses-manage'],
    queryFn: () => courseApi.getManage(),
  })

  const { data: studentsData } = useQuery({
    queryKey: ['students'],
    queryFn: () => userApi.getAll({ role: 'student', limit: 100 }),
  })

  const totalUsers = usersData?.total || 0
  const totalStudents = studentsData?.total || 0
  const allCourses: Course[] = coursesData?.courses || []
  const totalCourses = allCourses.length
  const publishedCourses = allCourses.filter((c: Course) => c.isPublished).length

  const stats = [
    { label: 'Jami foydalanuvchilar', value: totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: "O'quvchilar", value: totalStudents, icon: GraduationCap, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Jami kurslar', value: totalCourses, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Nashr qilingan', value: publishedCourses, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  ]

  const recentCourses: Course[] = allCourses.slice(0, 5)
  const recentUsers: User[] = usersData?.users?.slice(0, 5) || []

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Solih Farzand platformasiga xush kelibsiz</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold mt-1">{value}</p>
                </div>
                <div className={`p-3 rounded-xl ${bg}`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* So'nggi kurslar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">So'nggi kurslar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentCourses.map((course) => (
                <div key={course._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt="" className="w-12 h-10 object-cover rounded" />
                  ) : (
                    <div className="w-12 h-10 bg-green-100 rounded flex items-center justify-center text-lg">📚</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{course.title.uz}</p>
                    <p className="text-xs text-muted-foreground">{course.instructor?.name}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${course.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {course.isPublished ? 'Nashr' : 'Loyiha'}
                  </span>
                </div>
              ))}
              {recentCourses.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Hozircha kurs yo'q</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* So'nggi foydalanuvchilar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">So'nggi foydalanuvchilar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div key={user._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-1 rounded-full ${user.role === 'instructor' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {user.role === 'instructor' ? 'Instructor' : "O'quvchi"}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(user.createdAt)}</p>
                  </div>
                </div>
              ))}
              {recentUsers.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Hozircha foydalanuvchi yo'q</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
