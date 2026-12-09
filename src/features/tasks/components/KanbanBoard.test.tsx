import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { KanbanBoard } from './KanbanBoard'
import { TaskDetailModal } from './TaskDetailModal'
import type { Task } from '@/types/task'

function renderWithClient(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

describe('KanbanBoard & TaskDetailModal Accessibility', () => {
  const sampleTasks: Task[] = [
    {
      id: 1,
      project_id: 1,
      title: 'Rancang Skema',
      status: 'todo',
    },
    {
      id: 2,
      project_id: 1,
      title: 'Bangun Antarmuka',
      status: 'in_progress',
    },
    {
      id: 3,
      project_id: 1,
      title: 'Rilis Awal',
      status: 'done',
    },
  ]

  it('renders 3 columns with accessible add buttons and Indonesian keyboard instructions', async () => {
    const handleAddTask = vi.fn()
    const user = userEvent.setup()

    render(
      <KanbanBoard
        tasks={sampleTasks}
        onStatusChange={vi.fn()}
        onAddTask={handleAddTask}
        canAddTask={true}
      />
    )

    expect(screen.getByText('Perlu Dikerjakan')).toBeInTheDocument()
    expect(screen.getByText('Sedang Berjalan')).toBeInTheDocument()
    expect(screen.getByText('Selesai')).toBeInTheDocument()

    expect(
      screen.getByText(
        'Tekan spasi atau enter untuk mengangkat tugas, gunakan tombol panah untuk berpindah kolom, lalu tekan spasi atau enter untuk meletakkan.'
      )
    ).toBeInTheDocument()

    const addTodoBtn = screen.getByRole('button', {
      name: 'Tambah tugas di kolom Perlu Dikerjakan',
    })
    await user.click(addTodoBtn)
    expect(handleAddTask).toHaveBeenCalledWith('todo')
  })

  it('disables all status buttons and shows terminal notice when task status is done', () => {
    renderWithClient(
      <TaskDetailModal
        task={sampleTasks[2]}
        isOpen={true}
        onClose={vi.fn()}
        onStatusChange={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Perlu Dikerjakan' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Sedang Berjalan' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Selesai' })).toBeDisabled()
    expect(
      screen.getByText('Tugas yang sudah selesai tidak dapat diubah statusnya.')
    ).toBeInTheDocument()
  })
})
