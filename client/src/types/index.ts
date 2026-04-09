export interface LocalizedText {
  uz: string
  ru: string
  ky: string
}

export type Lang = 'uz' | 'ru' | 'ky'

export interface User {
  _id: string
  name: string
  email: string
  role: 'admin' | 'instructor' | 'student'
  language: Lang
  avatar?: string
  xp: number
  streak: { current: number; longest: number; lastActiveDate: string | null }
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
  type: 'multiple_choice' | 'fill_blank' | 'true_false' | 'flashcard' | 'matching'
  question: LocalizedText
  options: { _id: string; text: LocalizedText; isCorrect: boolean }[]
  pairs: { _id: string; left: LocalizedText; right: LocalizedText }[]
  explanation?: LocalizedText
  points: number
  order: number
}

export interface Enrollment {
  _id: string
  student: string
  course: Course
  progress: number
  xpEarned: number
  isCompleted: boolean
  enrolledAt: string
  completedAt?: string
}

export interface LessonProgress {
  _id: string
  student: string
  lesson: string
  course: string
  completed: boolean
  score: number
  maxScore: number
  xpEarned: number
  completedAt?: string
}

export interface Certificate {
  _id: string
  student: string
  course: Course
  certificateNumber: string
  issuedAt: string
}

export const CATEGORIES: { value: string; label: string; icon: string }[] = [
  { value: 'quron', label: "Qur'on", icon: '📖' },
  { value: 'hadis', label: 'Hadis', icon: '📜' },
  { value: 'fiqh', label: 'Fiqh', icon: '⚖️' },
  { value: 'aqida', label: 'Aqida', icon: '🕌' },
  { value: 'arabcha', label: 'Arabcha', icon: '🔤' },
  { value: 'tarix', label: 'Islom tarixi', icon: '🏛️' },
  { value: 'axloq', label: 'Axloq', icon: '💎' },
  { value: 'boshqa', label: 'Boshqa', icon: '📚' },
]

export const LEVELS = [
  { value: 'beginner', label: "Boshlang'ich" },
  { value: 'intermediate', label: "O'rta" },
  { value: 'advanced', label: 'Yuqori' },
]
