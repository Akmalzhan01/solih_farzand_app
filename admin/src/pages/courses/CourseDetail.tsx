import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft, Plus, ChevronDown, ChevronRight, Pencil, Trash2,
  Video, FileText, HelpCircle, Layers, CreditCard, X,
} from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { lessonApi } from '@/api/lesson.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Unit, Lesson, Exercise } from '@/types'

// ─── Unit Form ────────────────────────────────────────────────────────────────
const unitSchema = z.object({
  title: z.object({
    uz: z.string().min(1, 'Majburiy'),
    ru: z.string().optional().default(''),
    ky: z.string().optional().default(''),
  }),
  order: z.coerce.number().min(1),
})
type UnitFormData = z.infer<typeof unitSchema>

function UnitDialog({ courseId, unit, open, onClose, onSuccess }: {
  courseId: string
  unit?: Unit
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UnitFormData>({
    resolver: zodResolver(unitSchema),
    defaultValues: unit ? {
      title: { uz: unit.title.uz, ru: unit.title.ru || '', ky: unit.title.ky || '' },
      order: unit.order,
    } : { title: { uz: '', ru: '', ky: '' }, order: 1 },
  })

  const mutation = useMutation({
    mutationFn: (data: UnitFormData) => {
      const payload = { title: data.title, order: data.order }
      return unit
        ? courseApi.updateUnit(unit._id, payload)
        : courseApi.createUnit(courseId, payload)
    },
    onSuccess: () => { reset(); onSuccess() },
  })

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{unit ? 'Unitni tahrirlash' : 'Unit qo\'shish'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Sarlavha (UZ) *</Label>
            <Input placeholder="O'zbek tilida" {...register('title.uz')} />
            {errors.title?.uz && <p className="text-xs text-destructive">{errors.title.uz.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Sarlavha (RU)</Label>
              <Input placeholder="Ruscha" {...register('title.ru')} />
            </div>
            <div className="space-y-2">
              <Label>Sarlavha (KY)</Label>
              <Input placeholder="Qirg'izcha" {...register('title.ky')} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Tartib raqam *</Label>
            <Input type="number" min={1} {...register('order')} />
          </div>
          {mutation.isError && <p className="text-sm text-destructive">Xatolik yuz berdi</p>}
          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>Bekor</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Lesson Form ──────────────────────────────────────────────────────────────
const lessonSchema = z.object({
  title: z.object({
    uz: z.string().min(1, 'Majburiy'),
    ru: z.string().optional().default(''),
    ky: z.string().optional().default(''),
  }),
  type: z.enum(['video', 'text', 'quiz', 'mixed', 'flashcard']),
  youtubeUrl: z.string().optional(),
  content: z.object({
    uz: z.string().optional().default(''),
    ru: z.string().optional().default(''),
    ky: z.string().optional().default(''),
  }).optional(),
  xpReward: z.coerce.number().min(0),
  order: z.coerce.number().min(1),
})
type LessonFormData = z.infer<typeof lessonSchema>

function LessonDialog({ unitId, courseId, lesson, open, onClose, onSuccess }: {
  unitId: string
  courseId: string
  lesson?: Lesson
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: lesson ? {
      title: { uz: lesson.title.uz, ru: lesson.title.ru || '', ky: lesson.title.ky || '' },
      type: lesson.type,
      youtubeUrl: lesson.youtubeUrl || '',
      content: { uz: lesson.content?.uz || '', ru: lesson.content?.ru || '', ky: lesson.content?.ky || '' },
      xpReward: lesson.xpReward,
      order: lesson.order,
    } : { title: { uz: '', ru: '', ky: '' }, content: { uz: '', ru: '', ky: '' }, type: 'video', xpReward: 10, order: 1 },
  })

  const lessonType = watch('type')

  const mutation = useMutation({
    mutationFn: (data: LessonFormData) => {
      const fd = new FormData()
      fd.append('title', JSON.stringify(data.title))
      fd.append('content', JSON.stringify(data.content ?? { uz: '', ru: '', ky: '' }))
      fd.append('type', data.type)
      fd.append('xpReward', String(data.xpReward))
      fd.append('order', String(data.order))
      fd.append('courseId', courseId)
      if (data.youtubeUrl) fd.append('youtubeUrl', data.youtubeUrl)
      if (videoFile) fd.append('video', videoFile)
      return lesson
        ? lessonApi.update(lesson._id, fd)
        : lessonApi.create(unitId, fd)
    },
    onSuccess: () => { reset(); setVideoFile(null); onSuccess() },
  })

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lesson ? 'Darsni tahrirlash' : 'Dars qo\'shish'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Sarlavha (UZ) *</Label>
            <Input placeholder="O'zbek tilida" {...register('title.uz')} />
            {errors.title?.uz && <p className="text-xs text-destructive">{errors.title.uz.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Sarlavha (RU)</Label>
              <Input {...register('title.ru')} />
            </div>
            <div className="space-y-2">
              <Label>Sarlavha (KY)</Label>
              <Input {...register('title.ky')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Turi *</Label>
            <Select value={lessonType} onValueChange={(v) => setValue('type', v as LessonFormData['type'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="video">🎬 Video</SelectItem>
                <SelectItem value="text">📄 Matn</SelectItem>
                <SelectItem value="quiz">❓ Quiz (savol-javob)</SelectItem>
                <SelectItem value="flashcard">🃏 Flashcard (kartochkalar)</SelectItem>
                <SelectItem value="mixed">🎯 Aralash (video + quiz)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(lessonType === 'video' || lessonType === 'mixed') && (
            <div className="space-y-3 border rounded-lg p-3 bg-gray-50">
              <div className="space-y-2">
                <Label>YouTube URL</Label>
                <Input placeholder="https://youtube.com/watch?v=..." {...register('youtubeUrl')} />
              </div>
              <div className="space-y-2">
                <Label>Yoki video fayl (Cloudinary)</Label>
                <Input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
              </div>
            </div>
          )}

          {(lessonType === 'text' || lessonType === 'mixed') && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Kontent (UZ)</Label>
                <Textarea rows={3} {...register('content.uz')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Kontent (RU)</Label>
                  <Textarea rows={2} {...register('content.ru')} />
                </div>
                <div className="space-y-2">
                  <Label>Kontent (KY)</Label>
                  <Textarea rows={2} {...register('content.ky')} />
                </div>
              </div>
            </div>
          )}

          {(lessonType === 'quiz' || lessonType === 'flashcard') && (
            <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg">
              💡 Dars saqlanganidan keyin mashqlarni qo'shishingiz mumkin
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>XP mukofot</Label>
              <Input type="number" min={0} {...register('xpReward')} />
            </div>
            <div className="space-y-2">
              <Label>Tartib</Label>
              <Input type="number" min={1} {...register('order')} />
            </div>
          </div>

          {mutation.isError && <p className="text-sm text-destructive">Xatolik yuz berdi</p>}
          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>Bekor</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Exercise Dialog ──────────────────────────────────────────────────────────
type ExerciseType = 'multiple_choice' | 'fill_blank' | 'true_false' | 'flashcard' | 'matching'

interface OptionInput {
  text: { uz: string; ru: string; ky: string }
  isCorrect: boolean
}

interface PairInput {
  left: { uz: string; ru: string; ky: string }
  right: { uz: string; ru: string; ky: string }
}

const emptyOption = (): OptionInput => ({ text: { uz: '', ru: '', ky: '' }, isCorrect: false })
const emptyLocalized = () => ({ uz: '', ru: '', ky: '' })
const emptyPair = (): PairInput => ({ left: emptyLocalized(), right: emptyLocalized() })

function ExerciseDialog({ lessonId, open, onClose, onSuccess }: {
  lessonId: string
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [type, setType] = useState<ExerciseType>('multiple_choice')
  const [question, setQuestion] = useState(emptyLocalized())
  const [explanation, setExplanation] = useState(emptyLocalized())
  const [options, setOptions] = useState<OptionInput[]>([emptyOption(), emptyOption(), emptyOption(), emptyOption()])
  const [pairs, setPairs] = useState<PairInput[]>([emptyPair(), emptyPair(), emptyPair()])
  const [trueFalseCorrect, setTrueFalseCorrect] = useState<'true' | 'false'>('true')
  const [points, setPoints] = useState(5)
  const [order, setOrder] = useState(1)
  const [error, setError] = useState('')

  const reset = () => {
    setType('multiple_choice')
    setQuestion(emptyLocalized())
    setExplanation(emptyLocalized())
    setOptions([emptyOption(), emptyOption(), emptyOption(), emptyOption()])
    setPairs([emptyPair(), emptyPair(), emptyPair()])
    setTrueFalseCorrect('true')
    setPoints(5)
    setOrder(1)
    setError('')
  }

  const mutation = useMutation({
    mutationFn: () => {
      let finalOptions: OptionInput[] = []
      let finalPairs: PairInput[] = []

      if (type === 'multiple_choice' || type === 'fill_blank') {
        finalOptions = options.filter(o => o.text.uz.trim())
        if (finalOptions.length < 2) throw new Error('Kamida 2 ta variant kiriting')
        if (!finalOptions.some(o => o.isCorrect)) throw new Error('To\'g\'ri javobni belgilang')
      } else if (type === 'true_false') {
        finalOptions = [
          { text: { uz: "To'g'ri", ru: 'Верно', ky: 'Туура' }, isCorrect: trueFalseCorrect === 'true' },
          { text: { uz: "Noto'g'ri", ru: 'Неверно', ky: 'Туура эмес' }, isCorrect: trueFalseCorrect === 'false' },
        ]
      } else if (type === 'matching') {
        finalPairs = pairs.filter(p => p.left.uz.trim() && p.right.uz.trim())
        if (finalPairs.length < 2) throw new Error('Kamida 2 ta juft kiriting')
      }

      return lessonApi.createExercise(lessonId, {
        type,
        question: type === 'matching' ? { uz: 'Juftlashtiring', ru: 'Сопоставьте', ky: 'Дал келтириңиз' } : question,
        options: finalOptions,
        pairs: finalPairs,
        explanation: explanation.uz ? explanation : undefined,
        points,
        order,
      })
    },
    onSuccess: () => { reset(); onSuccess() },
    onError: (err: Error) => setError(err.message || 'Xatolik yuz berdi'),
  })

  const updateOption = (idx: number, field: 'uz' | 'ru' | 'ky', value: string) => {
    setOptions(prev => prev.map((o, i) => i === idx ? { ...o, text: { ...o.text, [field]: value } } : o))
  }
  const toggleCorrect = (idx: number) => {
    setOptions(prev => prev.map((o, i) => ({ ...o, isCorrect: i === idx })))
  }
  const updatePair = (idx: number, side: 'left' | 'right', field: 'uz' | 'ru' | 'ky', value: string) => {
    setPairs(prev => prev.map((p, i) => i === idx ? { ...p, [side]: { ...p[side], [field]: value } } : p))
  }

  const typeLabels: Record<ExerciseType, string> = {
    multiple_choice: '❓ Test (bir to\'g\'ri javob)',
    fill_blank: '📝 Bo\'shliq to\'ldirish',
    true_false: '✅ To\'g\'ri / Noto\'g\'ri',
    flashcard: '🃏 Flashcard (kartochka)',
    matching: '🔗 Juftlashtirish (matching)',
  }

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose() }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mashq qo'shish</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Type selector */}
          <div className="space-y-2">
            <Label>Mashq turi</Label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(typeLabels) as ExerciseType[]).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`text-left px-3 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${
                    type === t ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {typeLabels[t]}
                </button>
              ))}
            </div>
          </div>

          {/* Question / Front */}
          <div className="space-y-2">
            <Label>{type === 'flashcard' ? 'Old tomoni (savol)' : type === 'fill_blank' ? 'Savol (_____ qo\'ying)' : 'Savol'} (UZ) *</Label>
            <Textarea
              rows={2}
              placeholder={type === 'fill_blank' ? '"Innallaha maʼas _____"' : type === 'flashcard' ? 'Arabic so\'z yoki oyat...' : 'Savol matni...'}
              value={question.uz}
              onChange={e => setQuestion(p => ({ ...p, uz: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Ruscha" value={question.ru} onChange={e => setQuestion(p => ({ ...p, ru: e.target.value }))} />
              <Input placeholder="Qirg'izcha" value={question.ky} onChange={e => setQuestion(p => ({ ...p, ky: e.target.value }))} />
            </div>
          </div>

          {/* Options: multiple_choice / fill_blank */}
          {(type === 'multiple_choice' || type === 'fill_blank') && (
            <div className="space-y-2">
              <Label>Variantlar (UZ) — to'g'risini belgilang</Label>
              <div className="space-y-2">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCorrect(idx)}
                      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors ${
                        opt.isCorrect ? 'bg-primary border-primary' : 'border-gray-300 hover:border-primary'
                      }`}
                    />
                    <Input
                      placeholder={`${idx + 1}-variant`}
                      value={opt.text.uz}
                      onChange={e => updateOption(idx, 'uz', e.target.value)}
                    />
                    <Input
                      className="max-w-24"
                      placeholder="RU"
                      value={opt.text.ru}
                      onChange={e => updateOption(idx, 'ru', e.target.value)}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400">Doira = to'g'ri javob. Kamida 2 ta variant kiriting.</p>
            </div>
          )}

          {/* True/False */}
          {type === 'true_false' && (
            <div className="space-y-2">
              <Label>To'g'ri javob qaysi?</Label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setTrueFalseCorrect('true')}
                  className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${
                    trueFalseCorrect === 'true' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500'
                  }`}
                >
                  ✓ To'g'ri
                </button>
                <button
                  type="button"
                  onClick={() => setTrueFalseCorrect('false')}
                  className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${
                    trueFalseCorrect === 'false' ? 'border-red-400 bg-red-50 text-red-600' : 'border-gray-200 text-gray-500'
                  }`}
                >
                  ✗ Noto'g'ri
                </button>
              </div>
            </div>
          )}

          {/* Matching pairs */}
          {type === 'matching' && (
            <div className="space-y-3">
              <Label>Juftlar (chap → o'ng)</Label>
              {pairs.map((pair, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 p-3 border rounded-lg bg-gray-50">
                  <div className="space-y-1.5">
                    <p className="text-xs text-gray-500 font-medium">Chap (so'z)</p>
                    <Input placeholder="UZ" value={pair.left.uz} onChange={e => updatePair(idx, 'left', 'uz', e.target.value)} />
                    <Input placeholder="RU" value={pair.left.ru} onChange={e => updatePair(idx, 'left', 'ru', e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs text-gray-500 font-medium">O'ng (tarjima)</p>
                    <Input placeholder="UZ" value={pair.right.uz} onChange={e => updatePair(idx, 'right', 'uz', e.target.value)} />
                    <Input placeholder="RU" value={pair.right.ru} onChange={e => updatePair(idx, 'right', 'ru', e.target.value)} />
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPairs(p => [...p, emptyPair()])}
                className="gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Juft qo'shish
              </Button>
            </div>
          )}

          {/* Explanation / Back */}
          {type !== 'matching' && (
          <div className="space-y-2">
            <Label>{type === 'flashcard' ? 'Orqa tomoni (javob/tarjima)' : 'Izoh (ixtiyoriy)'} (UZ)</Label>
            <Textarea
              rows={2}
              placeholder={type === 'flashcard' ? 'Tarjima, transkripsiya...' : 'To\'g\'ri javob haqida izoh...'}
              value={explanation.uz}
              onChange={e => setExplanation(p => ({ ...p, uz: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Ruscha" value={explanation.ru} onChange={e => setExplanation(p => ({ ...p, ru: e.target.value }))} />
              <Input placeholder="Qirg'izcha" value={explanation.ky} onChange={e => setExplanation(p => ({ ...p, ky: e.target.value }))} />
            </div>
          </div>
          )}

          {/* Points + Order */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Ball</Label>
              <Input type="number" min={1} value={points} onChange={e => setPoints(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Tartib</Label>
              <Input type="number" min={1} value={order} onChange={e => setOrder(Number(e.target.value))} />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-3 pt-1">
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? 'Saqlanmoqda...' : 'Mashq qo\'shish'}
            </Button>
            <Button type="button" variant="outline" onClick={() => { reset(); onClose() }}>Bekor</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Lesson Row (with exercise management) ────────────────────────────────────
const EXERCISE_TYPE_LABEL: Record<string, string> = {
  multiple_choice: '❓',
  fill_blank: '📝',
  true_false: '✅',
  flashcard: '🃏',
}

function LessonRow({ lesson, courseId, unitId, onEdit, onDelete }: {
  lesson: Lesson
  courseId: string
  unitId: string
  onEdit: () => void
  onDelete: () => void
}) {
  const [showExercises, setShowExercises] = useState(false)
  const [addExercise, setAddExercise] = useState(false)

  const supportsExercises = lesson.type === 'quiz' || lesson.type === 'mixed' || lesson.type === 'flashcard'

  const { data: exercises = [], refetch: refetchExercises } = useQuery({
    queryKey: ['exercises', lesson._id],
    queryFn: () => lessonApi.getExercises(lesson._id),
    enabled: showExercises,
  })

  const deleteExercise = useMutation({
    mutationFn: (id: string) => lessonApi.deleteExercise(id),
    onSuccess: () => refetchExercises(),
  })

  const lessonTypeIcon = () => {
    if (lesson.type === 'video') return <Video className="w-3.5 h-3.5" />
    if (lesson.type === 'quiz') return <HelpCircle className="w-3.5 h-3.5" />
    if (lesson.type === 'flashcard') return <CreditCard className="w-3.5 h-3.5" />
    if (lesson.type === 'mixed') return <Layers className="w-3.5 h-3.5" />
    return <FileText className="w-3.5 h-3.5" />
  }

  return (
    <div>
      <div className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50">
        <span className="text-gray-400">{lessonTypeIcon()}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{lesson.title.uz}</p>
          <p className="text-xs text-gray-400">{lesson.xpReward} XP · #{lesson.order}</p>
        </div>
        <Badge variant="secondary" className="text-xs capitalize">{lesson.type}</Badge>
        {supportsExercises && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1 text-primary"
            onClick={() => setShowExercises(!showExercises)}
          >
            {showExercises ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            Mashqlar {exercises.length > 0 && `(${exercises.length})`}
          </Button>
        )}
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onEdit}>
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" onClick={onDelete}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Exercises panel */}
      {showExercises && supportsExercises && (
        <div className="ml-10 mr-4 mb-3 border rounded-lg bg-gray-50 overflow-hidden">
          {exercises.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">Hali mashq qo'shilmagan</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {(exercises as Exercise[]).map((ex, idx) => (
                <div key={ex._id} className="flex items-center gap-2 px-3 py-2">
                  <span className="text-base">{EXERCISE_TYPE_LABEL[ex.type] || '?'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{ex.question.uz}</p>
                    <p className="text-xs text-gray-400">{ex.points} ball · #{idx + 1}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{ex.type}</Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 text-destructive hover:text-destructive"
                    onClick={() => {
                      if (confirm('Mashqni o\'chirmoqchimisiz?')) deleteExercise.mutate(ex._id)
                    }}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="px-3 py-2 border-t border-gray-100">
            <Button size="sm" variant="outline" onClick={() => setAddExercise(true)} className="gap-1.5 h-7 text-xs">
              <Plus className="w-3 h-3" />
              Mashq qo'shish
            </Button>
          </div>
        </div>
      )}

      <ExerciseDialog
        lessonId={lesson._id}
        open={addExercise}
        onClose={() => setAddExercise(false)}
        onSuccess={() => { setAddExercise(false); refetchExercises() }}
      />
    </div>
  )
}

// ─── Unit Row ─────────────────────────────────────────────────────────────────
function UnitRow({ unit, courseId, onRefresh }: { unit: Unit; courseId: string; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [editUnit, setEditUnit] = useState(false)
  const [addLesson, setAddLesson] = useState(false)
  const [editLesson, setEditLesson] = useState<Lesson | null>(null)

  const { data: lessons = [], refetch } = useQuery({
    queryKey: ['lessons', unit._id],
    queryFn: () => lessonApi.getByUnit(unit._id),
    enabled: expanded,
  })

  const deleteUnit = useMutation({
    mutationFn: () => courseApi.deleteUnit(unit._id),
    onSuccess: onRefresh,
  })

  const deleteLesson = useMutation({
    mutationFn: (id: string) => lessonApi.delete(id),
    onSuccess: () => refetch(),
  })

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
        <button onClick={() => setExpanded(!expanded)} className="flex-shrink-0">
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{unit.title.uz}</p>
          {unit.title.ru && <p className="text-xs text-gray-400">{unit.title.ru}</p>}
        </div>
        <Badge variant="outline" className="text-xs">#{unit.order}</Badge>
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditUnit(true)}>
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive"
            onClick={() => {
              if (confirm('Unitni o\'chirmoqchimisiz? Barcha darslar ham o\'chadi.')) deleteUnit.mutate()
            }}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t divide-y">
          {(lessons as Lesson[]).map((lesson: Lesson) => (
            <LessonRow
              key={lesson._id}
              lesson={lesson}
              courseId={courseId}
              unitId={unit._id}
              onEdit={() => setEditLesson(lesson)}
              onDelete={() => {
                if (confirm('Darsni o\'chirmoqchimisiz?')) deleteLesson.mutate(lesson._id)
              }}
            />
          ))}
          <div className="px-6 py-3">
            <Button size="sm" variant="outline" onClick={() => setAddLesson(true)} className="gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Dars qo'shish
            </Button>
          </div>
        </div>
      )}

      <UnitDialog courseId={courseId} unit={unit} open={editUnit} onClose={() => setEditUnit(false)} onSuccess={() => { setEditUnit(false); onRefresh() }} />
      <LessonDialog unitId={unit._id} courseId={courseId} open={addLesson} onClose={() => setAddLesson(false)} onSuccess={() => { setAddLesson(false); refetch() }} />
      {editLesson && (
        <LessonDialog unitId={unit._id} courseId={courseId} lesson={editLesson} open={!!editLesson} onClose={() => setEditLesson(null)} onSuccess={() => { setEditLesson(null); refetch() }} />
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [addUnit, setAddUnit] = useState(false)

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', slug],
    queryFn: () => courseApi.getBySlug(slug!),
    enabled: !!slug,
  })

  const { data: units = [], refetch: refetchUnits } = useQuery({
    queryKey: ['units', course?._id],
    queryFn: () => courseApi.getUnits(course!._id),
    enabled: !!course?._id,
  })

  if (isLoading) return <div className="p-6 text-gray-500">Yuklanmoqda...</div>
  if (!course) return <div className="p-6 text-gray-500">Kurs topilmadi</div>

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/courses')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{course.title.uz}</h1>
          {course.title.ru && <p className="text-sm text-gray-400">{course.title.ru}</p>}
        </div>
        <div className="ml-auto flex gap-2">
          <Badge variant={course.isPublished ? 'success' : 'warning'}>
            {course.isPublished ? 'Faol' : 'Qoralama'}
          </Badge>
          <Badge variant="outline" className="capitalize">{course.category}</Badge>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-700">Unitlar ({units.length})</h2>
        <Button size="sm" onClick={() => setAddUnit(true)} className="gap-1.5">
          <Plus className="w-4 h-4" />
          Unit qo'shish
        </Button>
      </div>

      <div className="space-y-3">
        {units.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-10 text-center text-gray-400">
            Hali unit qo'shilmagan
          </div>
        ) : (
          [...units].sort((a: Unit, b: Unit) => a.order - b.order).map((unit: Unit) => (
            <UnitRow key={unit._id} unit={unit} courseId={course._id} onRefresh={refetchUnits} />
          ))
        )}
      </div>

      <UnitDialog
        courseId={course._id}
        open={addUnit}
        onClose={() => setAddUnit(false)}
        onSuccess={() => { setAddUnit(false); refetchUnits() }}
      />
    </div>
  )
}
