import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Upload } from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { userApi } from '@/api/user.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORIES, LEVELS, User } from '@/types'

interface FormData {
  titleUz: string; titleRu: string; titleKy: string
  descUz: string; descRu: string; descKy: string
  category: string; level: string; instructorId: string
}

export default function CourseForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)

  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string>('')
  const [category, setCategory] = useState('quron')
  const [level, setLevel] = useState('beginner')
  const [instructorId, setInstructorId] = useState('')

  const { data: courseData } = useQuery({
    queryKey: ['course', id],
    queryFn: () => courseApi.getManage(),
    enabled: isEdit,
  })

  const { data: instructorsData } = useQuery({
    queryKey: ['instructors'],
    queryFn: () => userApi.getAll({ role: 'instructor' }),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>()

  useEffect(() => {
    if (isEdit && courseData) {
      const course = courseData?.courses?.find((c: { _id: string }) => c._id === id)
      if (course) {
        reset({
          titleUz: course.title.uz, titleRu: course.title.ru, titleKy: course.title.ky,
          descUz: course.description.uz, descRu: course.description.ru, descKy: course.description.ky,
        })
        setCategory(course.category)
        setLevel(course.level)
        setInstructorId(course.instructor._id)
        if (course.thumbnail) setThumbnailPreview(course.thumbnail)
      }
    }
  }, [courseData, id, isEdit, reset])

  const createMutation = useMutation({
    mutationFn: (data: FormData) => courseApi.create(data as unknown as globalThis.FormData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses-manage'] })
      navigate('/courses')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: globalThis.FormData }) => courseApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses-manage'] })
      navigate('/courses')
    },
  })

  const onSubmit = (data: FormData) => {
    const fd = new globalThis.FormData()
    fd.append('title', JSON.stringify({ uz: data.titleUz, ru: data.titleRu, ky: data.titleKy }))
    fd.append('description', JSON.stringify({ uz: data.descUz, ru: data.descRu, ky: data.descKy }))
    fd.append('category', category)
    fd.append('level', level)
    fd.append('instructor', instructorId)
    if (thumbnail) fd.append('thumbnail', thumbnail)

    if (isEdit && id) {
      updateMutation.mutate({ id, data: fd })
    } else {
      createMutation.mutate(fd as unknown as FormData)
    }
  }

  const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setThumbnail(file)
      setThumbnailPreview(URL.createObjectURL(file))
    }
  }

  const instructors: User[] = instructorsData?.users || []
  const isLoading = createMutation.isPending || updateMutation.isPending

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate('/courses')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{isEdit ? 'Kursni tahrirlash' : 'Yangi kurs'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Thumbnail */}
        <Card>
          <CardHeader><CardTitle className="text-base">Muqova rasm</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {thumbnailPreview ? (
                <img src={thumbnailPreview} alt="" className="w-32 h-24 object-cover rounded-lg border" />
              ) : (
                <div className="w-32 h-24 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground">
                  <Upload className="h-6 w-6" />
                </div>
              )}
              <div>
                <Label htmlFor="thumbnail" className="cursor-pointer">
                  <Button type="button" variant="outline" onClick={() => document.getElementById('thumbnail')?.click()}>
                    <Upload className="h-4 w-4" /> Rasm tanlash
                  </Button>
                </Label>
                <input id="thumbnail" type="file" accept="image/*" className="hidden" onChange={handleThumbnail} />
                <p className="text-xs text-muted-foreground mt-2">JPG, PNG. Max 5MB</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sarlavhalar */}
        <Card>
          <CardHeader><CardTitle className="text-base">Kurs nomi</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>O'zbekcha *</Label>
              <Input placeholder="Arabcha alifbosi" {...register('titleUz', { required: true })} />
              {errors.titleUz && <p className="text-xs text-destructive">Majburiy maydon</p>}
            </div>
            <div className="space-y-2">
              <Label>Ruscha *</Label>
              <Input placeholder="Арабский алфавит" {...register('titleRu', { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Qirg'izcha *</Label>
              <Input placeholder="Арабча алфавит" {...register('titleKy', { required: true })} />
            </div>
          </CardContent>
        </Card>

        {/* Tavsiflar */}
        <Card>
          <CardHeader><CardTitle className="text-base">Tavsif</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>O'zbekcha *</Label>
              <Textarea placeholder="Kurs haqida..." rows={3} {...register('descUz', { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Ruscha *</Label>
              <Textarea placeholder="О курсе..." rows={3} {...register('descRu', { required: true })} />
            </div>
            <div className="space-y-2">
              <Label>Qirg'izcha *</Label>
              <Textarea placeholder="Курс жөнүндө..." rows={3} {...register('descKy', { required: true })} />
            </div>
          </CardContent>
        </Card>

        {/* Sozlamalar */}
        <Card>
          <CardHeader><CardTitle className="text-base">Sozlamalar</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Kategoriya</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Daraja</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Instructor</Label>
              <Select value={instructorId} onValueChange={setInstructorId}>
                <SelectTrigger><SelectValue placeholder="Tanlang" /></SelectTrigger>
                <SelectContent>
                  {instructors.map(i => <SelectItem key={i._id} value={i._id}>{i.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : 'Kurs yaratish'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/courses')}>
            Bekor qilish
          </Button>
        </div>
      </form>
    </div>
  )
}
