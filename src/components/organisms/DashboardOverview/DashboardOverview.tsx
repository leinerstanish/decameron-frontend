import { useTranslation } from 'react-i18next'
import { Badge } from '../../atoms/Badge/Badge'
import { Card } from '../../atoms/Card/Card'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { Typography } from '../../atoms/Typography/Typography'
import { StatCard } from '../../molecules/StatCard/StatCard'
import { Table } from '../../molecules/Table/Table'
import type { DashboardSummary } from '../../../types/dashboard'
import { DataRegion } from '../DataRegion/DataRegion'

const indicators = [
  { key: 'hotels', field: 'totalHotels', icon: 'building' },
  { key: 'cities', field: 'totalCities', icon: 'location' },
  { key: 'capacity', field: 'totalCapacity', icon: 'door' },
  { key: 'configured', field: 'configuredRooms', icon: 'check' },
  { key: 'remaining', field: 'remainingRooms', icon: 'clock' },
] satisfies { key: string; field: keyof DashboardSummary; icon: IconName }[]

interface DashboardOverviewProps {
  summary: DashboardSummary
}

export function DashboardOverview({ summary }: DashboardOverviewProps) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const percentage = new Intl.NumberFormat(i18n.resolvedLanguage, {
    style: 'percent', maximumFractionDigits: 1,
  })
  const distributionTitle = t('web.page.dashboard.chart.distribution')
  const pendingTitle = t('web.page.dashboard.pending.title')

  return (
    <>
      <section className="ui-dashboard__metrics" aria-label={t('web.page.dashboard.metrics')}>
        {indicators.map(({ key, field, icon }) => (
          <StatCard
            key={key}
            className="ui-dashboard__metric"
            label={t(`web.page.dashboard.card.${key}`)}
            value={number.format(summary[field])}
            icon={<Icon name={icon} />}
          />
        ))}
      </section>

      <div className="ui-dashboard__breakdown">
        <Card className="ui-dashboard__section">
          <Typography as="h2" className="ui-dashboard__section-title">{distributionTitle}</Typography>
          {summary.roomDistribution.length ? (
            <ul className="ui-dashboard__distribution" aria-label={distributionTitle}>
              {summary.roomDistribution.map(({ id, name, total }) => {
                const share = summary.configuredRooms > 0 ? total / summary.configuredRooms : 0
                return (
                  <li key={id}>
                    <div className="ui-dashboard__distribution-label">
                      <span>{name}</span>
                      <span>{number.format(total)} ({percentage.format(share)})</span>
                    </div>
                    <progress className="ui-progress__bar" max={1} value={share} aria-hidden="true" />
                  </li>
                )
              })}
            </ul>
          ) : <DataRegion state="empty" message={t('web.page.dashboard.dataUnavailable')} />}
        </Card>

        <Card className="ui-dashboard__section">
          <Typography as="h2" className="ui-dashboard__section-title">
            {t('web.page.dashboard.chart.cities')}
          </Typography>
          {summary.hotelsByCity.length ? (
            <ul className="ui-dashboard__cities">
              {summary.hotelsByCity.map(({ cityId, city, department, total }) => (
                <li key={cityId}>
                  <span>{city} <small>{department}</small></span>
                  <Badge>{t('web.page.dashboard.city.total', { count: total, total: number.format(total) })}</Badge>
                </li>
              ))}
            </ul>
          ) : <DataRegion state="empty" />}
        </Card>
      </div>

      <Card className="ui-dashboard__section">
        <Typography as="h2" className="ui-dashboard__section-title">{pendingTitle}</Typography>
        {summary.incompleteHotels.length ? (
          <Table
            label={pendingTitle}
            className="ui-dashboard__table"
            rows={summary.incompleteHotels}
            rowKey={(hotel) => hotel.id}
            columns={[
              { key: 'name', heading: t('web.page.hotels.field.name'), rowHeader: true, render: (hotel) => hotel.name },
              { key: 'city', heading: t('web.page.hotels.field.city'), render: (hotel) => hotel.city },
              { key: 'capacity', heading: t('web.page.hotels.field.capacity'), align: 'end', render: (hotel) => number.format(hotel.roomCapacity) },
              { key: 'configured', heading: t('web.page.dashboard.card.configured'), align: 'end', render: (hotel) => number.format(hotel.configuredRooms) },
              { key: 'remaining', heading: t('web.page.dashboard.card.remaining'), align: 'end',
                render: (hotel) => <Badge variant="warning">{number.format(hotel.remainingRooms)}</Badge> },
            ]}
          />
        ) : <DataRegion state="empty" message={t('web.page.dashboard.pending.empty')} />}
      </Card>
    </>
  )
}
