'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { X } from 'lucide-react'
import { useCreateRepo } from '@/hooks/use-repos'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  path: z.string().min(1, 'Path is required').startsWith('/', 'Must be an absolute path'),
  language: z.enum(['python', 'javascript', 'typescript', 'go']),
})

type FormData = z.infer<typeof schema>

interface Props {
  onClose: () => void
}

export default function RepoFormDialog({ onClose }: Props) {
  const createRepo = useCreateRepo()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { language: 'python' },
  })

  const onSubmit = async (data: FormData) => {
    await createRepo.mutateAsync(data)
    toast.success('Repo added')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Add Repository</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              {...register('name')}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="my-project"
            />
            {errors.name && (
              <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Path</label>
            <input
              {...register('path')}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="/home/user/projects/my-project"
            />
            {errors.path && (
              <p className="text-red-400 text-xs mt-1">{errors.path.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Language</label>
            <select
              {...register('language')}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="go">Go</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || createRepo.isPending}
              className="px-4 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
            >
              {createRepo.isPending ? 'Adding...' : 'Add Repo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
