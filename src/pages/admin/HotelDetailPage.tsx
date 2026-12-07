import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/atoms/Card/Card'
import { Icon, type IconName } from '../../components/atoms/Icon/Icon'
import { Typography } from '../../components/atoms/Typography/Typography'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { ProgressBar } from '../../components/molecules/ProgressBar/ProgressBar'
import { StatCard } from '../../components/molecules/StatCard/StatCard'
import { StatusBadge } from '../../components/molecules/StatusBadge/StatusBadge'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { HotelRoomDetails } from '../../components/organisms/HotelRoomDetails/HotelRoomDetails'
import { HttpError } from '../../lib/http'
import { hotelDetailPath, hotelEditPath, hotelRoomsPath, portalHotelPath, routes } from '../../router/navigation'
import { hotelService } from '../../services/hotel.service'
import type { DashboardSummary } from '../../types/dashboard'

const metrics = [
  { key: 'capacity', field: 'roomCapacity', icon: 'door' },
  { key: 'configured', field: 'configuredRooms', icon: 'check' },
  { key: 'remaining', field: 'remainingRooms', icon: 'clock' },
] satisfies { key: string; field: 'roomCapacity' | 'configuredRooms' | 'remainingRooms'; icon: IconName }[]

interface HotelDetailPageProps {
  readOnly?: boolean
}

export default function HotelDetailPage({ readOnly = false }: HotelDetailPageProps) {
  const { hotelId } = useParams()
  const id = Number(hotelId)
  const validId = /^\d+$/.test(hotelId ?? '') && Number.isSafeInteger(id) && id > 0
  const [search] = useSearchParams()
  const showRooms = search.get('section') === 'rooms'
  const { t, i18n } = useTranslation()
  const client = useQueryClient()
  const detail = useQuery({
    queryKey: ['hotels', id, 'detail'],
    enabled: validId,
    queryFn: ({ signal }) => Promise.all([hotelService.get(id, signal), hotelService.capacity(id, signal)]),
  })
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)

  const backLink = (
    <Link className="ui-hotel-registration__back" to={readOnly ? routes.portal : routes.hotels}>
      <Icon name="left" />{t(readOnly ? 'web.page.portal.back' : 'web.page.hotels.create.back')}
    </Link>
  )

  if (!validId) return <>{backLink}<DataRegion state="empty" message={t('web.error.notFound')} /></>
  if (detail.isError) return (
    <>
      {backLink}
      <DataRegion state="error"
        message={detail.error instanceof HttpError ? t(detail.error.messageKey) : undefined}
        onRetry={() => void detail.refetch()} />
    </>
  )
  if (detail.isPending) return <>{backLink}<DataRegion state="loading" /></>

  const [hotel, capacity] = detail.data
  const city = client.getQueryData<DashboardSummary>(['dashboard', 'summary'])
    ?.incompleteHotels.find((item) => item.id === id)?.city
  const status = capacity.remainingRooms === 0 ? 'complete' : 'incomplete'
  const overview = readOnly ? portalHotelPath(id) : hotelDetailPath(id)
  const rooms = `${overview}?section=rooms`

  return (
    <>
      {backLink}
      <Card className="ui-hotel-detail__section">
        <div className="ui-hotel-detail__identity">
          {city && <span className="ui-hotel-detail__city"><Icon name="location" />{city}</span>}
          <StatusBadge status={status} />
        </div>
        <PageHeader
          title={hotel.name}
          description={hotel.address}
          actions={!readOnly && (
            <>
              <Link className="ui-button ui-button--outline" to={hotelEditPath(id)}>
                <Icon name="pencil" />{t('web.page.hotels.button.edit')}
              </Link>
              <Link className="ui-button ui-button--primary" to={hotelRoomsPath(id)}>
                <Icon name="door" />{t('web.page.rooms.configure')}
              </Link>
            </>
          )}
        />
      </Card>

      <div className="ui-hotel-detail__metrics">
        {metrics.map(({ key, field, icon }) => (
          <StatCard key={key} label={t(`web.page.dashboard.card.${key}`)}
            value={number.format(capacity[field])} icon={<Icon name={icon} />} />
        ))}
      </div>
      <Card className="ui-hotel-detail__section">
        <Typography as="h2" className="ui-dashboard__section-title">{t('web.component.progress.label')}</Typography>
        <ProgressBar configured={capacity.configuredRooms} capacity={capacity.roomCapacity} />
      </Card>

      <nav className="ui-hotel-detail__navigation" aria-label={t('web.page.hotels.detail.sections')}>
        <Link to={overview} aria-current={!showRooms ? 'page' : undefined}>{t('web.page.hotels.create.general')}</Link>
        <Link to={rooms} aria-current={showRooms ? 'page' : undefined}>{t('web.page.rooms.title')}</Link>
      </nav>

      {showRooms ? <HotelRoomDetails hotelId={id} /> : (
        <div className="ui-hotel-detail__general">
          <Card className="ui-hotel-detail__section">
            <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.create.general')}</Typography>
            <dl className="ui-hotel-detail__fields">
              <div><dt>{t('web.page.hotels.field.name')}</dt><dd>{hotel.name}</dd></div>
              <div><dt>{t('web.page.hotels.field.city')}</dt><dd>{city ?? t('web.page.dashboard.value.unavailable')}</dd></div>
              <div><dt>{t('web.page.hotels.field.address')}</dt><dd>{hotel.address}</dd></div>
            </dl>
          </Card>
          <Card className="ui-hotel-detail__section">
            <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.detail.taxCapacity')}</Typography>
            <dl className="ui-hotel-detail__fields">
              <div><dt>{t('web.page.hotels.field.taxId')}</dt><dd>{hotel.taxId}</dd></div>
              <div><dt>{t('web.page.hotels.field.capacity')}</dt><dd>{number.format(capacity.roomCapacity)}</dd></div>
            </dl>
          </Card>
        </div>
      )}
    </>
  )
}
