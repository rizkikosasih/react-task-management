import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Calendar, FolderGit2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useProjectDetail } from '@/features/projects/hooks/useProjects'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useTaskStatusMutation } from '@/features/tasks/hooks/useTaskStatusMutation'
import { KanbanBoard } from '@/features/tasks/components/KanbanBoard'
import { KanbanSkeleton } from '@/features/tasks/components/KanbanSkeleton'
import { TaskModal } from '@/features/tasks/components/TaskModal'
import { TaskDetailModal } from '@/features/tasks/components/TaskDetailModal'
import { Button } from '@/components/ui/Button'
import { Toast } from '@/components/feedback/Toast'
import type { CreateTaskPayload, Task, TaskStatus, UpdateTaskPayload } from '@/types/task'

export const Route = createFileRoute('/projects/$projectId')({
  component: ProjectDetailPage,
})

function ProjectDetailPage() {
  const { projectId } = Route.useParams()
  const pId = Number(projectId)
  const { token, isAdmin } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) {
      navigate({ to: '/login' })
    }
  }, [token, navigate])

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [detailTask, setDetailTask] = useState<Task | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data: projectRes, isLoading: isProjectLoading } = useProjectDetail(pId)
  const { tasksQuery, createTaskMutation, updateTaskMutation } = useTasks({
    project_id: pId,
    per_page: 100,
  })
  const statusMutation = useTaskStatusMutation(pId)

  const project = projectRes?.data
  const tasks = tasksQuery.data?.data || []

  function handleStatusChange(taskId: number, newStatus: TaskStatus) {
    setErrorMessage(null)
    setDetailTask((prev) => (prev && prev.id === taskId ? { ...prev, status: newStatus } : prev))
    statusMutation.mutate(
      { id: taskId, status: newStatus },
      {
        onError: (err) => {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Gagal mengubah status tugas karena data baru saja diperbarui pengguna lain.'
          )
        },
      }
    )
  }

  function handleTaskSubmit(payload: CreateTaskPayload | UpdateTaskPayload) {
    if (selectedTask) {
      updateTaskMutation.mutate(
        { id: selectedTask.id, payload: payload as UpdateTaskPayload },
        {
          onSuccess: () => {
            setIsTaskModalOpen(false)
            setSelectedTask(null)
          },
        }
      )
    } else {
      createTaskMutation.mutate(payload as CreateTaskPayload, {
        onSuccess: () => {
          setIsTaskModalOpen(false)
        },
      })
    }
  }

  if (isProjectLoading) {
    return (
      <div className="space-y-8 animate-pulse" aria-hidden="true">
        <div className="space-y-4 pb-6 border-b border-border">
          <div className="h-4 w-36 bg-surface-subtle rounded" />
          <div className="h-8 w-64 bg-surface-subtle rounded-md" />
          <div className="h-4 w-96 max-w-full bg-surface-subtle rounded" />
        </div>
        <KanbanSkeleton />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto border border-rose-500/20">
          <FolderGit2 className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Proyek Tidak Ditemukan</h2>
        <p className="text-sm text-foreground-muted">
          Proyek mungkin telah dihapus atau Anda tidak memiliki hak akses.
        </p>
        <Link to="/projects">
          <Button variant="secondary">Kembali ke Katalog</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4 pb-6 border-b border-border">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted hover:text-primary-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Katalog Proyek</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground break-words">
              {project.name}
            </h1>
            <p className="text-sm text-foreground-muted max-w-2xl break-words">
              {project.description || 'Tidak ada deskripsi rinci.'}
            </p>
            {project.created_at && (
              <div className="flex items-center gap-1.5 text-xs text-foreground-muted pt-1">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Dibuat: {project.created_at}</span>
              </div>
            )}
          </div>

          {isAdmin() && (
            <Button
              className="shrink-0 whitespace-nowrap self-start md:self-auto"
              onClick={() => {
                setSelectedTask(null)
                setIsTaskModalOpen(true)
              }}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Tambah Tugas</span>
            </Button>
          )}
        </div>
      </div>

      {errorMessage && (
        <Toast type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />
      )}

      {tasksQuery.isLoading ? (
        <KanbanSkeleton />
      ) : (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onTaskClick={(task) => setDetailTask(task)}
          onAddTask={
            isAdmin()
              ? () => {
                  setSelectedTask(null)
                  setIsTaskModalOpen(true)
                }
              : undefined
          }
          canAddTask={isAdmin()}
        />
      )}

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false)
          setSelectedTask(null)
        }}
        task={selectedTask}
        projectId={pId}
        onSubmit={handleTaskSubmit}
        isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />

      <TaskDetailModal
        task={detailTask}
        isOpen={!!detailTask}
        onClose={() => setDetailTask(null)}
        onStatusChange={handleStatusChange}
        isUpdatingStatus={statusMutation.isPending}
      />
    </div>
  )
}
