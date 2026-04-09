import { useMemo, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle, Lock, Play, BookOpen, HelpCircle, Layers } from 'lucide-react'
import { GiLockedChest, GiOpenTreasureChest } from 'react-icons/gi'
import { courseApi } from '@/api/course.api'
import { enrollmentApi } from '@/api/enrollment.api'
import { useAuthStore } from '@/store/auth.store'
import { t, levelLabel, categoryLabel } from '@/lib/utils'
import { useT, tLang } from '@/lib/i18n'
import type { Unit, Lesson, Enrollment, Lang } from '@/types'

const WAVE = [0, 60, 88, 60, 0, -60, -88, -60]

type PathItem =
  | { kind: 'header'; unit: Unit; unitIndex: number }
  | { kind: 'lesson'; lesson: Lesson; globalIdx: number }
  | { kind: 'chest'; unit: Unit }

function lessonTypeIcon(type: string, size = 'w-5 h-5') {
  if (type === 'video') return <Play className={`${size} fill-current`} />
  if (type === 'quiz') return <HelpCircle className={size} />
  if (type === 'flashcard') return <Layers className={size} />
  return <BookOpen className={size} />
}

function NodeIcon({ type, completed, locked, active }: {
  type: string; completed: boolean; locked: boolean; active: boolean
}) {
  if (locked) return <Lock className="w-6 h-6 text-gray-400" />
  return (
    <span className={`${active ? 'text-white w-8 h-8' : completed ? 'text-white w-6 h-6' : 'text-white/80 w-6 h-6'}`}>
      {lessonTypeIcon(type, active ? 'w-8 h-8' : 'w-6 h-6')}
    </span>
  )
}

function ChestNode({ unit, lessonMap, completedIds, enrollment, courseId }: {
  unit: Unit
  lessonMap: Record<string, Lesson[]>
  completedIds: Set<string>
  enrollment: Enrollment | null
  courseId: string
}) {
  const { addXp } = useAuthStore()
  const T = useT()
  const storageKey = `chest-${courseId}-${unit._id}`

  const [claimed, setClaimed] = useState<number | null>(() => {
    const saved = localStorage.getItem(storageKey)
    return saved !== null ? Number(saved) : null
  })
  const [popping, setPopping] = useState(false)

  const unitLessons = lessonMap[unit._id] || []
  const isUnitCompleted =
    enrollment !== null &&
    unitLessons.length > 0 &&
    unitLessons.every(l => completedIds.has(l._id))

  const handleOpen = useCallback(() => {
    if (!isUnitCompleted || claimed !== null || popping) return
    const xp = Math.floor(Math.random() * 50) + 1
    setClaimed(xp)
    setPopping(true)
    addXp(xp)
    localStorage.setItem(storageKey, String(xp))
    setTimeout(() => setPopping(false), 600)
  }, [isUnitCompleted, claimed, popping, addXp, storageKey])

  const isOpen = claimed !== null

  return (
    <div className="flex justify-center py-6">
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={handleOpen}
          disabled={!isUnitCompleted || isOpen}
          className={`relative flex flex-col items-center gap-1 group transition-all ${
            !isUnitCompleted ? 'opacity-40 cursor-not-allowed' : isOpen ? 'cursor-default' : 'cursor-pointer'
          }`}
        >
          {/* XP bubble */}
          {isOpen && (
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 animate-pop-in">
              <div className="bg-amber-400 text-white text-sm font-black px-3 py-1 rounded-xl shadow-lg whitespace-nowrap">
                +{claimed} XP ⚡
              </div>
              <div className="flex justify-center mt-0.5">
                <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-amber-400" />
              </div>
            </div>
          )}

          <div className={`w-16 h-16 rounded-2xl border-b-4 flex items-center justify-center shadow-md transition-all ${
            isOpen
              ? 'bg-amber-400 border-amber-600'
              : isUnitCompleted
              ? 'bg-amber-100 border-amber-300 animate-wiggle group-hover:scale-110'
              : 'bg-gray-100 border-gray-200'
          } ${popping ? 'scale-125' : ''}`}>
            {isOpen
              ? <GiOpenTreasureChest className="w-9 h-9 text-white" />
              : <GiLockedChest className={`w-9 h-9 ${isUnitCompleted ? 'text-amber-600' : 'text-gray-400'}`} />
            }
          </div>
          <span className="text-xs font-semibold text-gray-400">
            {isOpen ? `+${claimed} ${T('course_xp_earned')}` : isUnitCompleted ? T('course_chest_open') : T('course_section_locked')}
          </span>
        </button>
      </div>
    </div>
  )
}

function LessonPath({
  sortedUnits, lessonMap, completedIds, enrollment, courseSlug, lang, allLessons, courseId,
}: {
  sortedUnits: Unit[]
  lessonMap: Record<string, Lesson[]>
  completedIds: Set<string>
  enrollment: Enrollment | null
  courseSlug: string
  lang: string
  allLessons: Lesson[]
  courseId: string
}) {
  const activeLessonId = useMemo(() => {
    for (let i = 0; i < allLessons.length; i++) {
      const lesson = allLessons[i]
      const prev = i > 0 ? allLessons[i - 1] : null
      const isLocked = !enrollment || (prev !== null && !completedIds.has(prev._id))
      if (!isLocked && !completedIds.has(lesson._id)) return lesson._id
    }
    return null
  }, [allLessons, completedIds, enrollment])

  const pathItems = useMemo(() => {
    const items: PathItem[] = []
    let globalIdx = 0
    sortedUnits.forEach((unit, unitIndex) => {
      items.push({ kind: 'header', unit, unitIndex })
      const lessons = [...(lessonMap[unit._id] || [])].sort((a, b) => a.order - b.order)
      lessons.forEach(lesson => {
        items.push({ kind: 'lesson', lesson, globalIdx: globalIdx++ })
      })
      items.push({ kind: 'chest', unit })
    })
    return items
  }, [sortedUnits, lessonMap])

  const unitColors = [
    { bg: 'from-emerald-500 to-teal-500', shadow: 'shadow-emerald-200' },
    { bg: 'from-blue-500 to-indigo-500', shadow: 'shadow-blue-200' },
    { bg: 'from-purple-500 to-violet-500', shadow: 'shadow-purple-200' },
    { bg: 'from-orange-500 to-amber-500', shadow: 'shadow-orange-200' },
    { bg: 'from-rose-500 to-pink-500', shadow: 'shadow-rose-200' },
  ]

  return (
    <div className="py-4">
      {pathItems.map((item) => {
        if (item.kind === 'header') {
          const color = unitColors[item.unitIndex % unitColors.length]
          return (
            <div key={`h-${item.unit._id}`} className="flex justify-center py-8">
              <div className={`bg-gradient-to-r ${color.bg} rounded-2xl px-8 py-5 text-white text-center w-80 shadow-lg ${color.shadow}`}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-xs uppercase tracking-widest font-bold opacity-75">
                    {tLang('course_section', lang as Lang)} {item.unit.order}
                  </span>
                  <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {(lessonMap[item.unit._id] || []).length} {tLang('course_lessons', lang as Lang)}
                  </span>
                </div>
                <p className="font-extrabold text-lg leading-snug">
                  {t(item.unit.title, lang)}
                </p>
              </div>
            </div>
          )
        }

        if (item.kind === 'chest') {
          return (
            <ChestNode
              key={`c-${item.unit._id}`}
              unit={item.unit}
              lessonMap={lessonMap}
              completedIds={completedIds}
              enrollment={enrollment}
              courseId={courseId}
            />
          )
        }

        const { lesson, globalIdx } = item
        const offset = WAVE[globalIdx % WAVE.length]
        const isCompleted = completedIds.has(lesson._id)
        const isActive = lesson._id === activeLessonId
        const lessonInAllIdx = allLessons.findIndex(l => l._id === lesson._id)
        const prev = lessonInAllIdx > 0 ? allLessons[lessonInAllIdx - 1] : null
        const isLocked = !enrollment || (prev !== null && !completedIds.has(prev._id))

        const nodeBase = 'flex items-center justify-center rounded-full border-b-[4px] select-none transition-transform duration-150'
        const nodeClass = isActive
          ? `w-20 h-20 bg-emerald-500 border-emerald-700 ring-[6px] ring-emerald-500/25 shadow-xl shadow-emerald-200 animate-bounce-node animate-pulse-ring hover:scale-110`
          : isCompleted
          ? `w-16 h-16 bg-emerald-500 border-emerald-700 shadow-md animate-pop-in hover:scale-110`
          : isLocked
          ? `w-16 h-16 bg-gray-200 border-gray-300 cursor-not-allowed`
          : `w-16 h-16 bg-emerald-500 border-emerald-700 shadow-md hover:scale-110`

        // Label position: show on opposite side from wave offset
        const labelLeft = offset >= 0

        return (
          <div
            key={lesson._id}
            className="relative flex justify-center items-center"
            style={{ height: 100 }}
          >
            <div className="relative" style={{ transform: `translateX(${offset}px)` }}>
              {/* "BOSHLASH" bubble */}
              {isActive && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                  <div className="bg-gray-900 text-white text-xs font-black px-4 py-2 rounded-xl whitespace-nowrap shadow-lg tracking-wide animate-bounce">
                    {tLang('lesson_start', lang as Lang)}
                  </div>
                  <div className="flex justify-center mt-0.5">
                    <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-gray-900" />
                  </div>
                </div>
              )}

              {/* Node */}
              <Link
                to={isLocked ? '#' : `/courses/${courseSlug}/lessons/${lesson._id}`}
                onClick={e => isLocked && e.preventDefault()}
                className={`${nodeBase} ${nodeClass}`}
              >
                <NodeIcon type={lesson.type} completed={isCompleted} locked={isLocked} active={isActive} />
              </Link>

              {/* Lesson label */}
              {!isLocked && (
                <div
                  className={`absolute top-1/2 -translate-y-1/2 flex flex-col pointer-events-none ${
                    labelLeft ? 'left-[calc(100%+14px)] items-start' : 'right-[calc(100%+14px)] items-end'
                  }`}
                  style={{ width: 120 }}
                >
                  <span className={`text-xs font-semibold leading-tight ${isCompleted ? 'text-emerald-600' : 'text-gray-700'}`}>
                    {t(lesson.title, lang)}
                  </span>
                  <span className="text-[11px] text-amber-500 font-bold mt-0.5">⚡ {lesson.xpReward} XP</span>
                </div>
              )}

              {/* Mascot */}
              {isActive && (
                <div
                  className="absolute top-1/2 -translate-y-1/2 text-4xl pointer-events-none animate-float"
                  style={labelLeft ? { right: 'calc(100% + 12px)' } : { left: 'calc(100% + 12px)' }}
                >
                  🦉
                </div>
              )}

              {/* Completed checkmark */}
              {isCompleted && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { user, lang } = useAuthStore()
  const T = useT()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', slug],
    queryFn: () => courseApi.getBySlug(slug!),
    enabled: !!slug,
  })

  const { data: units = [] } = useQuery({
    queryKey: ['units', course?._id],
    queryFn: () => courseApi.getUnits(course!._id),
    enabled: !!course?._id,
  })

  const { data: lessonMap = {} } = useQuery({
    queryKey: ['all-lessons', units.map((u: Unit) => u._id).join(',')],
    queryFn: async () => {
      const map: Record<string, Lesson[]> = {}
      await Promise.all(units.map(async (u: Unit) => {
        map[u._id] = await courseApi.getLessonsByUnit(u._id)
      }))
      return map
    },
    enabled: units.length > 0,
  })

  const { data: enrollments = [] } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: enrollmentApi.getMyEnrollments,
    enabled: !!user,
  })

  const enrollment: Enrollment | null =
    enrollments.find((e: Enrollment) => (e.course as any)._id === course?._id || e.course === course?._id) || null

  const { data: completedLessonIds = [] } = useQuery({
    queryKey: ['course-progress', course?._id],
    queryFn: () => enrollmentApi.getCourseProgress(course!._id),
    enabled: !!enrollment && !!course?._id,
  })

  const completedIds = new Set<string>(completedLessonIds)

  const sortedUnits = useMemo(
    () => [...units].sort((a: Unit, b: Unit) => a.order - b.order),
    [units]
  )

  const allLessons: Lesson[] = useMemo(
    () => sortedUnits.flatMap((u: Unit) =>
      [...(lessonMap[u._id] || [])].sort((a: Lesson, b: Lesson) => a.order - b.order)
    ),
    [sortedUnits, lessonMap]
  )

  const enrollMutation = useMutation({
    mutationFn: () => enrollmentApi.enroll(course!._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-enrollments'] }),
  })

  const handleEnroll = () => {
    if (!user) { navigate('/login'); return }
    enrollMutation.mutate()
  }

  if (isLoading) return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse space-y-4">
      <div className="h-64 bg-gray-200 rounded-2xl" />
      <div className="h-8 bg-gray-200 rounded w-1/2" />
      <div className="h-4 bg-gray-200 rounded w-3/4" />
    </div>
  )

  if (!course) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-4xl mb-4">😕</p>
      <p>{T('course_not_found')}</p>
    </div>
  )

  const totalLessons = allLessons.length
  const completedCount = completedLessonIds.length

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      {/* Course header card */}
      <div className="card overflow-hidden">
        {course.thumbnail ? (
          <div className="relative h-56 overflow-hidden">
            <img src={course.thumbnail} alt={t(course.title, lang)} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-5">
              <h1 className="text-2xl font-extrabold text-white leading-tight drop-shadow">
                {t(course.title, lang)}
              </h1>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-white">
            <h1 className="text-2xl font-extrabold">{t(course.title, lang)}</h1>
          </div>
        )}

        <div className="p-5">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full">
              {categoryLabel(course.category)}
            </span>
            <span className="text-xs bg-gray-100 text-gray-600 font-semibold px-3 py-1 rounded-full">
              {levelLabel(course.level)}
            </span>
            <span className="text-xs bg-amber-50 text-amber-600 font-semibold px-3 py-1 rounded-full">
              ⚡ {course.totalXp} XP
            </span>
          </div>

          <p className="text-sm text-gray-500 mb-3 leading-relaxed">{t(course.description, lang)}</p>
          <p className="text-xs text-gray-400 mb-5">
            {T('course_teacher')}: <span className="font-semibold text-gray-600">{course.instructor?.name}</span>
          </p>

          {enrollment ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                  <CheckCircle className="w-4 h-4" />
                  {T('course_enrolled')}
                </div>
                <span className="text-gray-500 font-medium">
                  {completedCount}/{totalLessons} {T('course_lessons')} · {enrollment.progress}%
                </span>
              </div>
              {/* Progress bar */}
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${enrollment.progress}%` }}
                />
              </div>
            </div>
          ) : (
            <button onClick={handleEnroll} disabled={enrollMutation.isPending} className="btn-primary w-full">
              {enrollMutation.isPending ? T('course_enrolling') : T('course_enroll_btn')}
            </button>
          )}
        </div>
      </div>

      {/* Lesson path */}
      {units.length > 0 && (
        <LessonPath
          sortedUnits={sortedUnits}
          lessonMap={lessonMap}
          completedIds={completedIds}
          enrollment={enrollment}
          courseSlug={slug!}
          lang={lang}
          allLessons={allLessons}
          courseId={course._id}
        />
      )}
    </div>
  )
}
