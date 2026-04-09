import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Lang, LocalizedText } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function t(text: LocalizedText | undefined, lang: Lang): string {
  if (!text) return ''
  return text[lang] || text.uz || ''
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '—'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('uz-UZ', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(d)
}

export function levelLabel(level: string): string {
  const map: Record<string, string> = {
    beginner: "Boshlang'ich",
    intermediate: "O'rta",
    advanced: 'Yuqori',
  }
  return map[level] || level
}

export function categoryLabel(cat: string): string {
  const map: Record<string, string> = {
    quron: "Qur'on", hadis: 'Hadis', fiqh: 'Fiqh', aqida: 'Aqida',
    arabcha: 'Arabcha', tarix: 'Islom tarixi', axloq: 'Axloq', boshqa: 'Boshqa',
  }
  return map[cat] || cat
}
