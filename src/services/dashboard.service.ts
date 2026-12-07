import { http } from '../lib/http'
import type { DashboardSummary } from '../types/dashboard'

export const dashboardService = {
  summary(signal?: AbortSignal) {
    return http<DashboardSummary>('/dashboard/summary', { format: 'json', signal })
  },
}
