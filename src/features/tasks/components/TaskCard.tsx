import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, User, GripVertical } from 'lucide-react'
import type { Task } from '@/types/task'
import { Badge } from '@/components/ui/Badge'

export interface TaskCardProps {
  task: Task
  onClick?: (task: Task) => void
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const isDone = task.status === 'done'

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: isDone,
    data: {
      task,
    },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  const assigneeName = typeof task.assigned_to === 'object' ? task.assigned_to?.name : null

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!onClick || e.target !== e.currentTarget) {
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick(task)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Buka rincian tugas ${task.title}` : undefined}
      className={`min-w-0 overflow-hidden bg-surface rounded-lg border border-border p-4 shadow-2xs hover:shadow-sm transition-all space-y-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
        isDragging ? 'opacity-40 ring-2 ring-primary ring-offset-2' : ''
      }`}
      onClick={() => onClick?.(task)}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-foreground text-sm leading-snug line-clamp-2 min-w-0 break-words">
          {task.title}
        </h4>
        {!isDone && (
          <button
            type="button"
            aria-label={`Pindahkan tugas ${task.title}`}
            className="cursor-grab shrink-0 text-foreground-muted hover:text-foreground p-0.5 rounded touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-foreground-muted line-clamp-2 leading-relaxed break-words">
          {task.description}
        </p>
      )}

      <div className="pt-2.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-foreground-muted min-w-0">
        <div className="flex items-center gap-1.5 min-w-0 max-w-full">
          {assigneeName ? (
            <div className="flex items-center gap-1.5 text-foreground font-medium min-w-0">
              <User className="w-3.5 h-3.5 text-primary-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{assigneeName}</span>
            </div>
          ) : (
            <span className="text-foreground-muted truncate">Belum ditugaskan</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {task.due_date && (
            <div className="flex items-center gap-1 text-foreground-muted whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{task.due_date}</span>
            </div>
          )}
          <Badge variant={task.status}>{task.status.replace('_', ' ')}</Badge>
        </div>
      </div>
    </div>
  )
}
