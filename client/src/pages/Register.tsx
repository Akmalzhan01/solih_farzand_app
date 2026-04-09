import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { authApi } from '@/api/auth.api'
import { useAuthStore } from '@/store/auth.store'
import { useT } from '@/lib/i18n'

const LANGS = [
  { value: 'uz', label: "O'zbek", flag: '🇺🇿' },
  { value: 'ru', label: 'Русский', flag: '🇷🇺' },
  { value: 'ky', label: 'Кыргызча', flag: '🇰🇬' },
]

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  language: z.enum(['uz', 'ru', 'ky']),
})
type FormData = z.infer<typeof schema>

export default function Register() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const T = useT()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { language: 'uz' },
  })

  const selectedLang = watch('language')

  const onSubmit = async (data: FormData) => {
    try {
      setError('')
      const { user, token } = await authApi.register(data)
      setAuth(user, token)
      navigate('/')
    } catch {
      setError(T('register_error'))
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-primary-dark">
      <div className="flex flex-col items-center justify-center py-10 px-4 gap-4">
        <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center mb-1">
          <span className="text-4xl">📖</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Solih Farzand</h1>
        <p className="text-white/65 text-sm">{T('register_subtitle')}</p>
      </div>

      <div className="flex-1 bg-white rounded-t-3xl px-6 pt-8 pb-10 shadow-2xl">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-1">{T('register_title')}</h2>
        <p className="text-gray-400 text-sm mb-8">{T('register_subtitle2')}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">{T('register_name')}</label>
            <div className="relative flex items-center">
              <User className="absolute left-4 w-4 h-4 text-gray-400 pointer-events-none" />
              <input className="input pl-11" placeholder={T('register_name_placeholder')} {...register('name')} />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1">{T('val_min2')}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Email</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                className="input pl-11"
                type="email"
                placeholder="email@misol.uz"
                autoComplete="email"
                {...register('email')}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{T('val_email')}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">{T('login_password')}</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                className="input pl-11 pr-11"
                type={showPassword ? 'text' : 'password'}
                placeholder={T('val_min6')}
                autoComplete="new-password"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{T('val_min6')}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">{T('register_lang')}</label>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map(l => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => setValue('language', l.value as 'uz' | 'ru' | 'ky')}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 font-semibold text-sm transition-colors ${
                    selectedLang === l.value
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xl">{l.flag}</span>
                  <span className="text-xs">{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">{error}</div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? T('register_loading') : (
              <>{T('register_btn')} <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          {T('register_has_account')}{' '}
          <Link to="/login" className="text-primary font-bold hover:underline">{T('register_login_link')}</Link>
        </p>
      </div>
    </div>
  )
}
