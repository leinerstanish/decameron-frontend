import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/atoms/Icon/Icon'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { DashboardOverview } from '../../components/organisms/DashboardOverview/DashboardOverview'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { HttpError } from '../../lib/http'
import { routes } from '../../router/navigation'
import { dashboardService } from '../../services/dashboard.service'

export function DashboardPage() {
  const { t } = useTranslation()
  const { data, error, refetch } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: ({ signal }) => dashboardService.summary(signal),
  })

  return (
    <>
      <PageHeader
        title={t('web.page.dashboard.title')}
        description={t('web.page.dashboard.subtitle')}
        actions={
          <Link className="ui-button ui-button--primary" to={routes.createHotel}>
            <Icon name="plus" />{t('web.page.hotels.button.create')}
          </Link>
        }
      />

      {data ? <DashboardOverview summary={data} /> : error ? (
        <DataRegion
          state="error"
          message={error instanceof HttpError ? t(error.messageKey) : undefined}
          onRetry={() => void refetch()}
        />
      ) : <DataRegion state="loading" />}
    </>
  )
}
