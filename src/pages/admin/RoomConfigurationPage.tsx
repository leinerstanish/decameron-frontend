import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../../components/atoms/Icon/Icon'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { RoomConfigurationEditor } from '../../components/organisms/RoomConfigurationEditor/RoomConfigurationEditor'
import { HttpError } from '../../lib/http'
import { hotelDetailPath, routes } from '../../router/navigation'
import { hotelService } from '../../services/hotel.service'

export default function RoomConfigurationPage() {
  const { t } = useTranslation()
  const { hotelId } = useParams()
  const id = Number(hotelId)
  const validId = /^\d+$/.test(hotelId ?? '') && Number.isSafeInteger(id) && id > 0
  const capacity = useQuery({
    queryKey: ['hotels', id, 'capacity'],
    queryFn: ({ signal }) => hotelService.capacity(id, signal),
    enabled: validId,
  })

  return (
    <>
      <Link className="ui-hotel-registration__back" to={validId ? hotelDetailPath(id) + '?section=rooms' : routes.hotels}>
        <Icon name="left" />{t('web.page.rooms.back')}
      </Link>
      <PageHeader title={t('web.page.rooms.title')} description={capacity.data?.name} />
      {!validId ? <DataRegion state="empty" message={t('web.error.notFound')} /> : capacity.isError ? (
        <DataRegion state="error"
          message={capacity.error instanceof HttpError ? t(capacity.error.messageKey) : undefined}
          onRetry={() => void capacity.refetch()} />
      ) : capacity.isPending ? <DataRegion state="loading" /> : (
        <RoomConfigurationEditor key={id} capacity={capacity.data} />
      )}
    </>
  )
}
