import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms/Button/Button'
import { cn } from '../../../lib/cn'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  const { t } = useTranslation()
  if (totalPages < 2) return null

  const currentPage = Math.min(Math.max(page, 1), totalPages)

  return (
    <nav className={cn('ui-pagination', className)} aria-label={t('web.component.pagination.label')}>
      <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
        {t('web.component.pagination.previous')}
      </Button>
      <span aria-live="polite" aria-current="page">
        {t('web.component.pagination.current', { page: currentPage, totalPages })}
      </span>
      <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
        {t('web.component.pagination.next')}
      </Button>
    </nav>
  )
}
