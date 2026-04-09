import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Eye, EyeOff, BookOpen } from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CATEGORIES, LEVELS, Course } from '@/types'
import { formatDate } from '@/lib/utils'

export default function CourseList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['courses-manage'],
    queryFn: () => courseApi.getManage(),
  })

  const deleteMutation = useMutation({
    mutationFn: courseApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses-manage'] }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => courseApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses-manage'] }),
  })

  const togglePublish = (course: Course) => {
    const fd = new FormData()
    fd.append('isPublished', String(!course.isPublished))
    updateMutation.mutate({ id: course._id, data: fd })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Kursni o'chirishni tasdiqlaysizmi?")) return
    setDeletingId(id)
    await deleteMutation.mutateAsync(id)
    setDeletingId(null)
  }

  const courses: Course[] = data?.courses || []

  const getCategoryLabel = (val: string) => CATEGORIES.find(c => c.value === val)?.label || val
  const getLevelLabel = (val: string) => LEVELS.find(l => l.value === val)?.label || val

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Kurslar</h1>
          <p className="text-muted-foreground mt-1">{courses.length} ta kurs</p>
        </div>
        <Button onClick={() => navigate('/courses/new')}>
          <Plus className="h-4 w-4" />
          Yangi kurs
        </Button>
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
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Kurs</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Instructor</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Kategoriya</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Daraja</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Holat</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Sana</th>
                <th className="text-right p-4 text-sm font-medium text-muted-foreground">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {course.thumbnail ? (
                        <img src={course.thumbnail} alt="" className="w-12 h-9 object-cover rounded" />
                      ) : (
                        <div className="w-12 h-9 bg-green-100 rounded flex items-center justify-center text-lg">📚</div>
                      )}
                      <div>
                        <p className="font-medium text-sm">{course.title.uz}</p>
                        <p className="text-xs text-muted-foreground">{course.title.ru}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">{course.instructor?.name}</td>
                  <td className="p-4">
                    <Badge variant="secondary">{getCategoryLabel(course.category)}</Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant="outline">{getLevelLabel(course.level)}</Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant={course.isPublished ? 'success' : 'warning'}>
                      {course.isPublished ? 'Nashr' : 'Loyiha'}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{formatDate(course.createdAt)}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => togglePublish(course)}
                        title={course.isPublished ? 'Yashirish' : 'Nashr qilish'}
                      >
                        {course.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="icon" title="Darslarni boshqarish" onClick={() => navigate(`/courses/${course.slug}/detail`)}>
                        <BookOpen className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => navigate(`/courses/${course._id}/edit`)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(course._id)}
                        disabled={deletingId === course._id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-muted-foreground">
                    Hozircha kurs yo'q. Birinchi kursni yarating!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
