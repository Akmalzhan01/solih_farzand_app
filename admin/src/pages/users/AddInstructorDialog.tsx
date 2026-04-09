import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { userApi } from '@/api/user.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const schema = z.object({
  name: z.string().min(2, 'Kamida 2 ta belgi'),
  email: z.string().email("To'g'ri email kiriting"),
  password: z.string().min(6, 'Kamida 6 ta belgi'),
})
type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function AddInstructorDialog({ open, onClose, onSuccess }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: userApi.createInstructor,
    onSuccess: () => {
      reset()
      onSuccess()
    },
  })

  const onSubmit = (data: FormData) => mutation.mutate(data)

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Instructor qo'shish</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Ism *</Label>
            <Input placeholder="Ahmad Karimov" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Email *</Label>
            <Input type="email" placeholder="instructor@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Parol *</Label>
            <Input type="password" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>

          {mutation.isError && (
            <div className="bg-destructive/10 text-destructive text-sm px-3 py-2 rounded-md">
              Xatolik yuz berdi. Email band bo'lishi mumkin.
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={mutation.isPending} className="flex-1">
              {mutation.isPending ? 'Qo\'shilmoqda...' : 'Qo\'shish'}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose}>
              Bekor
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
