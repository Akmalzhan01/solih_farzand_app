import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { authApi } from '@/api/auth.api'
import { useAuthStore } from '@/store/auth.store'
import { useT } from '@/lib/i18n'

export default function Login() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const T = useT()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const schema = z.object({
    email: z.string().email(T('val_email')),
    password: z.string().min(6, T('val_min6')),
  })
  type FormData = z.infer<typeof schema>

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      setError('')
      const { user, token } = await authApi.login(data.email, data.password)
      if (user.role === 'admin') {
        setError(T('login_admin_error'))
        return
      }
      setAuth(user, token)
      navigate('/')
    } catch {
      setError(T('login_error'))
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-primary-dark">
      <div className="flex flex-col items-center justify-center py-12 px-4 gap-4">
        <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center mb-1">
          <span className="text-4xl">🕌</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Solih Farzand</h1>
        <p className="text-white/65 text-sm">{T('login_subtitle')}</p>
      </div>

      <div className="flex-1 bg-white rounded-t-3xl px-6 pt-8 pb-10 shadow-2xl">
        <h2 className="text-2xl font-extrabold text-gray-900 mb-1">{T('login_welcome')}</h2>
        <p className="text-gray-400 text-sm mb-8">{T('login_subtitle2')}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">{T('login_password')}</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                className="input pl-11 pr-11"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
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
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">{error}</div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? T('login_loading') : (
              <>{T('login_btn')} <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs text-gray-400">{T('login_or')}</span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>

        <p className="text-center text-sm text-gray-500">
          {T('login_no_account')}{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">
            {T('login_register_link')}
          </Link>
        </p>
      </div>
    </div>
  )
}
