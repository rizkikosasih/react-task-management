import type { TaskStatus } from '@/types/task'

export interface NotificationPayloadData {
  event: string
  task_id: number
  project_id: number
  project_name: string
  task_title: string
  task_status: TaskStatus
  due_date: string | null
  assigned_by_id: number
  assigned_by_name: string
  task_url: string
  title: string
  message: string
}

export interface AppNotification {
  id: string
  type: string
  data: NotificationPayloadData
  is_read: boolean
  read_at: string | null
  created_at: string
}

export interface FetchNotificationsParams {
  unread_only?: boolean
  per_page?: number
  cursor?: string | null
}

export interface MarkAllNotificationsReadData {
  marked_count: number
}
