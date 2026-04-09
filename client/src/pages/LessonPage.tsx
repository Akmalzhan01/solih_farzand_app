import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle, XCircle, RotateCcw } from 'lucide-react'
import { courseApi } from '@/api/course.api'
import { enrollmentApi } from '@/api/enrollment.api'
import { useAuthStore } from '@/store/auth.store'
import { t } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import type { Exercise } from '@/types'

// ─── Sound Effects ────────────────────────────────────────────────────────────
function playSound(type: 'correct' | 'wrong' | 'complete') {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const t = ctx.currentTime

    // Toy xylophone note: triangle + soft harmonic + low-pass filter
    const xylo = (freq: number, start: number, dur: number, vol = 0.32) => {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 4000
      filter.connect(ctx.destination)

      const play = (f: number, v: number, wave: OscillatorType = 'triangle') => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = wave
        osc.frequency.value = f
        osc.connect(gain)
        gain.connect(filter)
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(v, start + 0.012)   // snappy attack
        gain.gain.exponentialRampToValueAtTime(v * 0.6, start + 0.06) // decay
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
        osc.start(start)
        osc.stop(start + dur + 0.05)
      }
      play(freq, vol)                // fundamental
      play(freq * 2.01, vol * 0.25) // soft octave shimmer
    }

    if (type === 'correct') {
      // Cheerful C-E-G arpeggio + sparkle — like a toy piano win
      xylo(523.25, t,        0.30)       // C5
      xylo(659.25, t + 0.11, 0.28)       // E5
      xylo(783.99, t + 0.22, 0.40)       // G5
      xylo(1046.5, t + 0.30, 0.22, 0.18) // C6 sparkle

    } else if (type === 'wrong') {
      // Soft "uh-oh" slide down — playful, not scary
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1400
      filter.connect(ctx.destination)

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.connect(gain)
      gain.connect(filter)

      osc.frequency.setValueAtTime(400, t)
      osc.frequency.setValueAtTime(300, t + 0.07)
      osc.frequency.exponentialRampToValueAtTime(200, t + 0.35)
      // tiny wobble at end — cartoon feel
      osc.frequency.setValueAtTime(215, t + 0.35)
      osc.frequency.setValueAtTime(195, t + 0.42)

      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.3, t + 0.025)
      gain.gain.setValueAtTime(0.25, t + 0.2)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.52)
      osc.start(t)
      osc.stop(t + 0.56)

    } else if (type === 'complete') {
      // Happy victory jingle: C-E-G-E-G-C6 melody + bass chord
      const melody: [number, number, number, number][] = [
        [523.25, 0,    0.16, 0.30],  // C5
        [659.25, 0.14, 0.16, 0.30],  // E5
        [783.99, 0.28, 0.16, 0.30],  // G5
        [659.25, 0.42, 0.12, 0.26],  // E5
        [783.99, 0.52, 0.12, 0.28],  // G5
        [1046.5, 0.64, 0.65, 0.36],  // C6 — long hold
      ]
      melody.forEach(([f, dt, d, v]) => xylo(f, t + dt, d, v))
      // Bass chord on final note
      xylo(261.63, t + 0.64, 0.65, 0.18) // C4
      xylo(392.00, t + 0.64, 0.65, 0.14) // G4
    }
  } catch { /* ignore */ }
}

// ─── Flashcard Exercise ───────────────────────────────────────────────────────
function FlashcardExercise({ ex, onAnswer }: {
  ex: Exercise
  onAnswer: (correct: boolean) => void
}) {
  const { lang } = useAuthStore()
  const T = useT()
  const [flipped, setFlipped] = useState(false)

  return (
    <div className="space-y-4">
      <div
        className={`min-h-48 rounded-2xl border-2 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all ${
          flipped ? 'bg-primary/5 border-primary/30' : 'bg-gray-50 border-gray-200 hover:border-primary/30'
        }`}
        onClick={() => !flipped && setFlipped(true)}
      >
        {!flipped ? (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">{T('flashcard_front')}</p>
            <p className="text-2xl font-bold text-gray-800 leading-relaxed">{t(ex.question, lang)}</p>
            <p className="text-sm text-gray-400 mt-4">{T('flashcard_tap')}</p>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-primary/70 uppercase tracking-wide mb-3">{T('flashcard_back')}</p>
            <p className="text-xl font-semibold text-primary leading-relaxed">
              {ex.explanation ? t(ex.explanation, lang) : '—'}
            </p>
            <button
              className="mt-4 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
              onClick={(e) => { e.stopPropagation(); setFlipped(false) }}
            >
              <RotateCcw className="w-3 h-3" /> {T('flashcard_review')}
            </button>
          </>
        )}
      </div>

      {flipped && (
        <div className="flex gap-3">
          <button
            onClick={() => onAnswer(false)}
            className="flex-1 py-3.5 rounded-xl border-2 border-red-300 text-red-500 font-bold hover:bg-red-50 transition-colors"
          >
            {T('flashcard_dont_know')}
          </button>
          <button
            onClick={() => onAnswer(true)}
            className="flex-1 py-3.5 rounded-xl border-2 border-primary bg-primary/5 text-primary font-bold hover:bg-primary/10 transition-colors"
          >
            {T('flashcard_know')}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── True/False Exercise ─────────────────────────────────────────────────────
function TrueFalseExercise({ ex, onAnswer, answered, chosenCorrect }: {
  ex: Exercise
  onAnswer: (optionIdx: number, correct: boolean) => void
  answered: boolean
  chosenCorrect: boolean | null
}) {
  const { lang } = useAuthStore()
  const T = useT()

  const trueOpt = ex.options[0]
  const falseOpt = ex.options[1]

  const getBtnClass = (idx: number, isCorrect: boolean) => {
    const base = 'flex-1 py-4 rounded-xl border-2 font-bold text-base transition-all '
    if (!answered) return base + (idx === 0
      ? 'border-emerald-300 text-emerald-600 hover:bg-emerald-50'
      : 'border-red-300 text-red-500 hover:bg-red-50')
    if (isCorrect) return base + 'border-primary bg-primary/10 text-primary'
    return base + 'border-gray-200 text-gray-400'
  }

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold leading-relaxed">{t(ex.question, lang)}</p>
      <div className="flex gap-3">
        {trueOpt && (
          <button
            className={getBtnClass(0, trueOpt.isCorrect)}
            onClick={() => !answered && onAnswer(0, trueOpt.isCorrect)}
          >
            {answered && trueOpt.isCorrect && '✓ '}{t(trueOpt.text, lang)}
          </button>
        )}
        {falseOpt && (
          <button
            className={getBtnClass(1, falseOpt.isCorrect)}
            onClick={() => !answered && onAnswer(1, falseOpt.isCorrect)}
          >
            {answered && falseOpt.isCorrect && '✓ '}{t(falseOpt.text, lang)}
          </button>
        )}
      </div>
      {answered && (
        <div className={`text-sm px-4 py-3 rounded-xl ${chosenCorrect ? 'bg-primary/10 text-primary' : 'bg-red-50 text-red-600'}`}>
          {chosenCorrect ? T('trueFalse_correct') : T('trueFalse_wrong')}
          {ex.explanation && <span className="ml-2">— {t(ex.explanation, lang)}</span>}
        </div>
      )}
    </div>
  )
}

// ─── Multiple Choice / Fill-in-blank Exercise ─────────────────────────────────
function MultipleChoiceExercise({ ex, onAnswer, answered, selectedId }: {
  ex: Exercise
  onAnswer: (optionId: string, correct: boolean) => void
  answered: boolean
  selectedId: string | null
}) {
  const { lang } = useAuthStore()
  const T = useT()

  const getClass = (opt: Exercise['options'][0]) => {
    let cls = 'w-full text-left p-4 rounded-xl border-2 font-medium transition-all '
    if (!answered) return cls + 'border-gray-200 hover:border-primary hover:bg-primary/5 cursor-pointer'
    if (opt._id === selectedId && opt.isCorrect) return cls + 'border-primary bg-primary/10 text-primary'
    if (opt._id === selectedId && !opt.isCorrect) return cls + 'border-red-400 bg-red-50 text-red-600'
    if (opt.isCorrect) return cls + 'border-primary bg-primary/5 text-primary'
    return cls + 'border-gray-200 text-gray-400'
  }

  return (
    <div className="space-y-4">
      {ex.type === 'fill_blank' && (
        <p className="text-xs text-gray-400 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
          {T('fill_blank_hint')}
        </p>
      )}
      <p className="text-lg font-semibold leading-relaxed">{t(ex.question, lang)}</p>
      <div className="space-y-2.5">
        {ex.options.map((opt) => (
          <button key={opt._id} className={getClass(opt)} onClick={() => !answered && onAnswer(opt._id, opt.isCorrect)}>
            <div className="flex items-center justify-between">
              <span>{t(opt.text, lang)}</span>
              {answered && opt.isCorrect && <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />}
              {answered && opt._id === selectedId && !opt.isCorrect && <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
            </div>
          </button>
        ))}
      </div>
      {answered && ex.explanation && (
        <div className="bg-blue-50 text-blue-700 text-sm px-4 py-3 rounded-xl">
          💡 {t(ex.explanation, lang)}
        </div>
      )}
    </div>
  )
}

// ─── Matching Exercise ────────────────────────────────────────────────────────
function MatchingExercise({ ex, onAnswer }: {
  ex: Exercise
  onAnswer: (correct: boolean) => void
}) {
  const { lang } = useAuthStore()
  const T = useT()
  const pairs = ex.pairs || []

  // Shuffle right side once
  const [rightOrder] = useState(() => {
    const indices = pairs.map((_, i) => i)
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]]
    }
    return indices
  })

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null)
  // matched: leftIdx → rightIdx
  const [matched, setMatched] = useState<Record<number, number>>({})
  // wrong flash: leftIdx
  const [wrongFlash, setWrongFlash] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const matchedLefts = new Set(Object.keys(matched).map(Number))
  const matchedRights = new Set(Object.values(matched))

  const handleLeftClick = (leftIdx: number) => {
    if (matchedLefts.has(leftIdx) || done) return
    setSelectedLeft(prev => prev === leftIdx ? null : leftIdx)
  }

  const handleRightClick = (rightOriginalIdx: number) => {
    if (matchedRights.has(rightOriginalIdx) || done) return
    if (selectedLeft === null) return

    if (rightOriginalIdx === selectedLeft) {
      // Correct!
      playSound('correct')
      const newMatched = { ...matched, [selectedLeft]: rightOriginalIdx }
      setMatched(newMatched)
      setSelectedLeft(null)
      if (Object.keys(newMatched).length === pairs.length) {
        setDone(true)
        setTimeout(() => onAnswer(true), 600)
      }
    } else {
      // Wrong
      playSound('wrong')
      setWrongFlash(selectedLeft)
      setTimeout(() => { setWrongFlash(null); setSelectedLeft(null) }, 700)
    }
  }

  if (done) return (
    <div className="text-center py-8 animate-pop-in">
      <p className="text-5xl mb-3">🎉</p>
      <p className="text-lg font-bold text-primary">{T('match_all_correct')}</p>
    </div>
  )

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400 text-center">{T('match_select_hint')}</p>
      <div className="grid grid-cols-2 gap-3">
        {/* Left column */}
        <div className="space-y-2">
          {pairs.map((pair, leftIdx) => {
            const isMatched = matchedLefts.has(leftIdx)
            const isSelected = selectedLeft === leftIdx
            const isWrong = wrongFlash === leftIdx
            return (
              <button
                key={leftIdx}
                onClick={() => handleLeftClick(leftIdx)}
                disabled={isMatched}
                className={`w-full px-4 py-3 rounded-xl border-2 font-semibold text-sm text-center transition-all duration-200 ${
                  isMatched
                    ? 'border-primary bg-primary/10 text-primary opacity-70 cursor-default'
                    : isWrong
                    ? 'border-red-400 bg-red-50 text-red-600 scale-95'
                    : isSelected
                    ? 'border-primary bg-primary text-white shadow-lg scale-105'
                    : 'border-gray-200 hover:border-primary hover:bg-primary/5 cursor-pointer'
                }`}
              >
                {t(pair.left, lang)}
              </button>
            )
          })}
        </div>

        {/* Right column (shuffled) */}
        <div className="space-y-2">
          {rightOrder.map((origIdx) => {
            const pair = pairs[origIdx]
            const isMatched = matchedRights.has(origIdx)
            return (
              <button
                key={origIdx}
                onClick={() => handleRightClick(origIdx)}
                disabled={isMatched || selectedLeft === null}
                className={`w-full px-4 py-3 rounded-xl border-2 font-semibold text-sm text-center transition-all duration-200 ${
                  isMatched
                    ? 'border-primary bg-primary/10 text-primary opacity-70 cursor-default'
                    : selectedLeft !== null
                    ? 'border-gray-200 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                    : 'border-gray-200 text-gray-500 cursor-not-allowed opacity-60'
                }`}
              >
                {t(pair.right, lang)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-1.5 pt-2">
        {pairs.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all ${matchedLefts.has(i) ? 'bg-primary scale-125' : 'bg-gray-200'}`}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Quiz / Flashcard Section ─────────────────────────────────────────────────
function ExerciseSection({ exercises, onComplete }: {
  exercises: Exercise[]
  onComplete: (score: number, max: number) => void
}) {
  // queue: active list (starts as all exercises, then becomes wrong ones)
  const [queue, setQueue] = useState<Exercise[]>(exercises)
  const [current, setCurrent] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [chosenCorrect, setChosenCorrect] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [isReviewRound, setIsReviewRound] = useState(false)
  // collect wrong exercises for next round (ref = sync read inside goNext)
  const wrongRef = useRef<Exercise[]>([])

  const T = useT()
  const ex = queue[current]
  const maxScore = exercises.reduce((s, e) => s + e.points, 0)

  const markWrong = () => {
    if (!wrongRef.current.find(e => e._id === ex._id)) {
      wrongRef.current = [...wrongRef.current, ex]
    }
  }

  const handleOptionAnswer = (optionId: string, isCorrect: boolean) => {
    if (answered) return
    setSelectedId(optionId)
    setAnswered(true)
    setChosenCorrect(isCorrect)
    playSound(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) { if (!isReviewRound) setScore(s => s + ex.points) }
    else markWrong()
  }

  const handleTrueFalseAnswer = (_idx: number, isCorrect: boolean) => {
    if (answered) return
    setAnswered(true)
    setChosenCorrect(isCorrect)
    playSound(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) { if (!isReviewRound) setScore(s => s + ex.points) }
    else markWrong()
  }

  const handleFlashcardAnswer = (correct: boolean) => {
    playSound(correct ? 'correct' : 'wrong')
    if (correct && !isReviewRound) setScore(s => s + ex.points)
    if (!correct) markWrong()
    goNext(correct)
  }

  const handleMatchingAnswer = (correct: boolean) => {
    if (correct && !isReviewRound) setScore(s => s + ex.points)
    goNext(correct)
  }

  const resetExerciseState = () => {
    setAnswered(false)
    setSelectedId(null)
    setChosenCorrect(null)
  }

  const goNext = (lastCorrect?: boolean) => {
    const isLast = current + 1 >= queue.length

    if (!isLast) {
      setCurrent(c => c + 1)
      resetExerciseState()
      return
    }

    // End of queue — check for wrong exercises
    const wrong = wrongRef.current
    if (wrong.length > 0) {
      wrongRef.current = []
      setQueue(wrong)
      setCurrent(0)
      resetExerciseState()
      setIsReviewRound(true)
    } else {
      playSound('complete')
      setDone(true)
      // For auto-nav types (flashcard/matching), score setState is async — add manually
      const isAutoNav = ex.type === 'flashcard' || ex.type === 'matching'
      const finalScore = isAutoNav && !isReviewRound && lastCorrect ? score + ex.points : score
      onComplete(finalScore, maxScore)
    }
  }

  if (done) return (
    <div className="text-center py-10 space-y-3">
      <div className="text-6xl animate-bounce">🎉</div>
      <h3 className="text-2xl font-extrabold text-gray-800">{T('lesson_congrats')}</h3>
      <p className="text-gray-400 text-sm">{T('lesson_saving')}</p>
    </div>
  )

  const isFlashcard = ex.type === 'flashcard'
  const isTrueFalse = ex.type === 'true_false'
  const isMatching = ex.type === 'matching'
  const isLast = current + 1 >= queue.length

  const typeBadge: Record<string, string> = {
    flashcard: '🃏 Flashcard',
    true_false: "✅ To'g'ri/Noto'g'ri",
    fill_blank: "📝 Bo'shliq to'ldirish",
    matching: '🔗 Juftlashtirish',
    multiple_choice: '❓ Quiz',
  }

  return (
    <div className="space-y-5">
      {/* Review round banner */}
      {isReviewRound && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl">
          <span className="text-lg">🔄</span>
          <p className="text-sm font-semibold text-amber-700">
            {T('review_round_msg')}
          </p>
        </div>
      )}

      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>{current + 1} / {queue.length}</span>
        <span className="font-medium">{score} {T('lesson_points')}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all"
          style={{ width: `${(current / queue.length) * 100}%` }}
        />
      </div>

      {/* Exercise type badge */}
      <div className="flex items-center gap-2">
        <span className="text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full">
          {typeBadge[ex.type] ?? '❓ Quiz'}
        </span>
      </div>

      {/* Exercise renderer — key forces remount on exercise change */}
      {isFlashcard && (
        <FlashcardExercise key={ex._id} ex={ex} onAnswer={handleFlashcardAnswer} />
      )}
      {isTrueFalse && (
        <TrueFalseExercise
          key={ex._id}
          ex={ex}
          onAnswer={handleTrueFalseAnswer}
          answered={answered}
          chosenCorrect={chosenCorrect}
        />
      )}
      {isMatching && (
        <MatchingExercise key={ex._id} ex={ex} onAnswer={handleMatchingAnswer} />
      )}
      {!isFlashcard && !isTrueFalse && !isMatching && (
        <MultipleChoiceExercise
          key={ex._id}
          ex={ex}
          onAnswer={handleOptionAnswer}
          answered={answered}
          selectedId={selectedId}
        />
      )}

      {/* Next button */}
      {answered && !isFlashcard && !isMatching && (
        <button onClick={() => goNext()} className="btn-primary w-full">
          {!isLast ? T('lesson_next_btn') : wrongRef.current.length > 0 ? T('lesson_retry_mistakes') : T('lesson_finish')}
        </button>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LessonPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>()
  const { lang, user, addXp } = useAuthStore()
  const T = useT()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [completed, setCompleted] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [earnedScore, setEarnedScore] = useState(0)
  const [totalScore, setTotalScore] = useState(0)

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => courseApi.getLessonById(lessonId!),
    enabled: !!lessonId,
  })

  const { data: prevLessonId, isLoading: isPrevLoading } = useQuery({
    queryKey: ['lesson-prev', lessonId],
    queryFn: () => courseApi.getPrevLesson(lessonId!),
    enabled: !!lessonId,
  })

  const { data: completedLessonIds = [], isLoading: isProgressLoading } = useQuery({
    queryKey: ['course-progress', lesson?.course],
    queryFn: () => enrollmentApi.getCourseProgress(lesson!.course as string),
    enabled: !!lesson?.course && typeof prevLessonId === 'string',
  })

  const hasExercises = lesson?.type === 'quiz' || lesson?.type === 'mixed' || lesson?.type === 'flashcard'

  const isLocked = typeof prevLessonId === 'string' && !completedLessonIds.includes(prevLessonId)

  const { data: exercises = [] } = useQuery({
    queryKey: ['exercises', lessonId],
    queryFn: () => courseApi.getExercises(lessonId!),
    enabled: !!lessonId && hasExercises,
  })

  const completeMutation = useMutation({
    mutationFn: (data: { score?: number; maxScore?: number }) =>
      enrollmentApi.completeLesson(lessonId!, data),
    onSuccess: (res) => {
      const earned = res.xpEarned || 0
      setXpEarned(earned)
      setCompleted(true)
      if (earned > 0) addXp(earned)
      // enrollment.progress ni cache da darhol yangilaymiz
      if (res.courseProgress !== undefined && lesson?.course) {
        queryClient.setQueryData(['my-enrollments'], (old: import('@/types').Enrollment[] | undefined) =>
          old?.map(e =>
            (e.course as import('@/types').Course)._id === lesson.course || e.course === lesson.course
              ? { ...e, progress: res.courseProgress }
              : e
          ) ?? old
        )
      }
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] })
      queryClient.invalidateQueries({ queryKey: ['course-progress', lesson?.course] })
    },
  })

  const handleComplete = (score = 0, maxScore = 0) => {
    setEarnedScore(score)
    setTotalScore(maxScore)
    completeMutation.mutate({ score, maxScore })
  }

  const scorePct = totalScore > 0 ? earnedScore / totalScore : 1
  const stars = scorePct >= 1 ? 3 : scorePct >= 0.6 ? 2 : 1

  const needsProgressCheck = typeof prevLessonId === 'string'
  if (isLoading || isPrevLoading || (needsProgressCheck && isProgressLoading)) return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-pulse space-y-4">
      <div className="h-8 bg-gray-200 rounded w-1/2" />
      <div className="aspect-video bg-gray-200 rounded-2xl" />
    </div>
  )

  if (!lesson) return <div className="text-center py-20 text-gray-400">{T('lesson_not_found')}</div>

  if (isLocked) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <p className="text-6xl mb-6">🔒</p>
      <h2 className="text-xl font-bold text-gray-800 mb-2">{T('lesson_locked_title')}</h2>
      <p className="text-gray-500 mb-8">{T('lesson_locked_desc')}</p>
      <button onClick={() => navigate(`/courses/${slug}`)} className="btn-primary">
        {T('lesson_back')}
      </button>
    </div>
  )

  const lessonTypeLabel: Record<string, string> = {
    video: '🎬 Video',
    text: '📄 Matn',
    quiz: '❓ Quiz',
    mixed: '🎯 Aralash',
    flashcard: '🃏 Flashcard',
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate(`/courses/${slug}`)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        {T('lesson_back')}
      </button>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold flex-1">{t(lesson.title, lang)}</h1>
        <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full font-medium">
          {lessonTypeLabel[lesson.type] || lesson.type}
        </span>
      </div>

      {/* Video */}
      {lesson.youtubeVideoId && (
        <div className="aspect-video rounded-2xl overflow-hidden mb-6 bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${lesson.youtubeVideoId}`}
            className="w-full h-full"
            allowFullScreen
            title={t(lesson.title, lang)}
          />
        </div>
      )}

      {lesson.cloudinaryUrl && !lesson.youtubeVideoId && (
        <div className="aspect-video rounded-2xl overflow-hidden mb-6 bg-black">
          <video src={lesson.cloudinaryUrl} controls className="w-full h-full" />
        </div>
      )}

      {/* Matn kontent */}
      {lesson.content && t(lesson.content, lang) && (
        <div className="card p-6 mb-6 prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap text-gray-700">{t(lesson.content, lang)}</p>
        </div>
      )}

      {/* Exercises (quiz, mixed, flashcard) */}
      {hasExercises && exercises.length > 0 && !completed && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold mb-5">
            {lesson.type === 'flashcard' ? T('lesson_cards_title') : T('lesson_exercises_title')}
          </h2>
          <ExerciseSection
            exercises={exercises}
            onComplete={handleComplete}
          />
        </div>
      )}

      {/* Complete button for video/text */}
      {(lesson.type === 'video' || lesson.type === 'text') && !completed && (
        <div className="card p-6">
          <button
            onClick={() => handleComplete()}
            disabled={completeMutation.isPending}
            className="btn-primary w-full"
          >
            {completeMutation.isPending ? T('lesson_saving_btn') : T('lesson_finish_btn')}
          </button>
        </div>
      )}

      {(lesson.type === 'video' || lesson.type === 'text') && completed && (
        <div className="rounded-3xl overflow-hidden shadow-xl border border-primary/20">
          <div className="relative bg-gradient-to-br from-primary to-emerald-500 px-6 pt-10 pb-8 text-center text-white">
            <span className="absolute top-4 left-8 text-2xl animate-bounce">⭐</span>
            <span className="absolute top-3 right-8 text-2xl animate-bounce" style={{ animationDelay: '0.3s' }}>✨</span>
            <span className="absolute top-8 left-5 text-lg animate-bounce" style={{ animationDelay: '0.6s' }}>💫</span>
            <span className="absolute top-5 right-4 text-xl animate-bounce" style={{ animationDelay: '0.15s' }}>🌟</span>
            <div className="text-6xl mb-3">🏆</div>
            <h3 className="text-2xl font-extrabold mb-1">{T('lesson_congrats')}</h3>
            <p className="text-white/80 text-sm">{T('lesson_completed')}</p>
          </div>
          <div className="bg-white px-6 pb-6 pt-5 space-y-4">
            {xpEarned > 0 && (
              <div className="flex items-center justify-center gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl py-4">
                <span className="text-3xl">⚡</span>
                <div className="text-center">
                  <p className="text-2xl font-extrabold text-amber-600">+{xpEarned} XP</p>
                  <p className="text-xs text-amber-500">{T('lesson_xp_added')}</p>
                </div>
              </div>
            )}
            <p className="text-center text-xs text-gray-400 italic">{T('lesson_quote')}</p>
            <button onClick={() => navigate(`/courses/${slug}`)} className="btn-primary w-full py-3.5 text-base font-bold">
              {T('lesson_next')}
            </button>
          </div>
        </div>
      )}

      {/* After quiz/flashcard completion */}
      {completed && hasExercises && (
        <div className="rounded-3xl overflow-hidden shadow-xl border border-primary/20">
          <div className="relative bg-gradient-to-br from-primary to-emerald-500 px-6 pt-10 pb-8 text-center text-white">
            <span className="absolute top-4 left-8 text-2xl animate-bounce">⭐</span>
            <span className="absolute top-3 right-8 text-2xl animate-bounce" style={{ animationDelay: '0.3s' }}>✨</span>
            <span className="absolute top-8 left-5 text-lg animate-bounce" style={{ animationDelay: '0.6s' }}>💫</span>
            <span className="absolute top-5 right-4 text-xl animate-bounce" style={{ animationDelay: '0.15s' }}>🌟</span>
            <div className="text-6xl mb-3">🏆</div>
            <h3 className="text-2xl font-extrabold mb-1">{T('lesson_congrats')}</h3>
            <p className="text-white/80 text-sm">{T('lesson_completed')}</p>
          </div>
          <div className="bg-white px-6 pb-6 pt-5 space-y-4">
            {totalScore > 0 && (
              <div className="text-center">
                <div className="flex justify-center gap-2 text-4xl mb-2">
                  <span className={stars >= 1 ? '' : 'grayscale opacity-30'}>⭐</span>
                  <span className={stars >= 2 ? '' : 'grayscale opacity-30'}>⭐</span>
                  <span className={stars >= 3 ? '' : 'grayscale opacity-30'}>⭐</span>
                </div>
                <p className="text-sm text-gray-500 font-medium">{earnedScore} / {totalScore} {T('lesson_points')}</p>
              </div>
            )}
            {xpEarned > 0 && (
              <div className="flex items-center justify-center gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl py-4">
                <span className="text-3xl">⚡</span>
                <div className="text-center">
                  <p className="text-2xl font-extrabold text-amber-600">+{xpEarned} XP</p>
                  <p className="text-xs text-amber-500">{T('lesson_xp_added')}</p>
                </div>
              </div>
            )}
            <p className="text-center text-xs text-gray-400 italic">{T('lesson_quote')}</p>
            <button onClick={() => navigate(`/courses/${slug}`)} className="btn-primary w-full py-3.5 text-base font-bold">
              {T('lesson_next')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
