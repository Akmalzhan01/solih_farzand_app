export interface LocalizedText {
  uz: string
  ru: string
  ky: string
}

export interface User {
  _id: string
  name: string
  email: string
  role: 'admin' | 'instructor' | 'student'
  language: 'uz' | 'ru' | 'ky'
  avatar?: string
  xp: number
  streak: {
    current: number
    longest: number
    lastActiveDate: string | null
  }
  isActive: boolean
  createdAt: string
}

export interface Course {
  _id: string
  title: LocalizedText
  description: LocalizedText
  thumbnail?: string
  instructor: Pick<User, '_id' | 'name' | 'avatar'>
  category: string
  level: 'beginner' | 'intermediate' | 'advanced'
  isPublished: boolean
  totalXp: number
  slug: string
  createdAt: string
}

export interface Unit {
  _id: string
  course: string
  title: LocalizedText
  description: LocalizedText
  order: number
  isPublished: boolean
}

export interface Lesson {
  _id: string
  unit: string
  course: string
  title: LocalizedText
  description: LocalizedText
  type: 'video' | 'quiz' | 'text' | 'mixed' | 'flashcard'
  youtubeUrl?: string
  youtubeVideoId?: string
  cloudinaryUrl?: string
  content?: LocalizedText
  order: number
  xpReward: number
  duration?: number
  isPublished: boolean
}

export interface Exercise {
  _id: string
  lesson: string
  type: 'multiple_choice' | 'fill_blank' | 'true_false' | 'flashcard'
  question: LocalizedText
  options: { text: LocalizedText; isCorrect: boolean }[]
  explanation?: LocalizedText
  points: number
  order: number
}

export interface Enrollment {
  _id: string
  student: User
  course: Course
  progress: number
  xpEarned: number
  isCompleted: boolean
  enrolledAt: string
  completedAt?: string
}

export interface LessonProgress {
  _id: string
  student: User
  lesson: Lesson
  course: string
  completed: boolean
  score: number
  maxScore: number
  attempts: number
  xpEarned: number
  instructorNote?: string
  instructorScore?: number
  completedAt?: string
}

export const CATEGORIES = [
  { value: 'quron', label: "Qur'on" },
  { value: 'hadis', label: 'Hadis' },
  { value: 'fiqh', label: 'Fiqh' },
  { value: 'aqida', label: 'Aqida' },
  { value: 'arabcha', label: 'Arabcha' },
  { value: 'tarix', label: 'Islom tarixi' },
  { value: 'axloq', label: 'Axloq' },
  { value: 'boshqa', label: 'Boshqa' },
]

export const LEVELS = [
  { value: 'beginner', label: 'Boshlang\'ich' },
  { value: 'intermediate', label: "O'rta" },
  { value: 'advanced', label: 'Yuqori' },
]
