import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, UserX, UserCheck, GraduationCap } from 'lucide-react'
import { userApi } from '@/api/user.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { User } from '@/types'
import AddInstructorDialog from './AddInstructorDialog'

export default function UserList() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('student')
  const [showAddInstructor, setShowAddInstructor] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['users', roleFilter, search],
    queryFn: () => userApi.getAll({ role: roleFilter || undefined, search: search || undefined }),
  })

  const toggleMutation = useMutation({
    mutationFn: userApi.toggleStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  const users: User[] = data?.users || []
  const total: number = data?.total || 0

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Foydalanuvchilar</h1>
          <p className="text-muted-foreground mt-1">{total} ta foydalanuvchi</p>
        </div>
        <Button onClick={() => setShowAddInstructor(true)}>
          <GraduationCap className="h-4 w-4" />
          Instructor qo'shish
        </Button>
      </div>

      {/* Filter */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Ism bo'yicha qidirish..."
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: 'student', label: "O'quvchilar" },
            { value: 'instructor', label: 'Instructorlar' },
            { value: '', label: 'Barchasi' },
          ].map(({ value, label }) => (
            <Button
              key={value}
              variant={roleFilter === value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRoleFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Yuklanmoqda...</div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Foydalanuvchi</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Rol</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Til</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">XP</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Streak</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Holat</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Sana</th>
                <th className="text-right p-4 text-sm font-medium text-muted-foreground">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={user.role === 'instructor' ? 'default' : 'secondary'}>
                      {user.role === 'instructor' ? 'Instructor' : "O'quvchi"}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm uppercase text-muted-foreground">{user.language}</td>
                  <td className="p-4 text-sm font-medium text-yellow-600">{user.xp} XP</td>
                  <td className="p-4 text-sm">🔥 {user.streak.current}</td>
                  <td className="p-4">
                    <Badge variant={user.isActive ? 'success' : 'destructive'}>
                      {user.isActive ? 'Faol' : 'Bloklangan'}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{formatDate(user.createdAt)}</td>
                  <td className="p-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleMutation.mutate(user._id)}
                      title={user.isActive ? 'Bloklash' : 'Faollashtirish'}
                      disabled={toggleMutation.isPending}
                    >
                      {user.isActive
                        ? <UserX className="h-4 w-4 text-destructive" />
                        : <UserCheck className="h-4 w-4 text-green-600" />}
                    </Button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-muted-foreground">
                    Foydalanuvchi topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AddInstructorDialog
        open={showAddInstructor}
        onClose={() => setShowAddInstructor(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
          setShowAddInstructor(false)
        }}
      />
    </div>
  )
}
