import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useRoomOptionCatalog } from '../../../hooks/useRoomOptionCatalog'
import { HttpError } from '../../../lib/http'
import { hotelService } from '../../../services/hotel.service'
import { Card } from '../../atoms/Card/Card'
import { Typography } from '../../atoms/Typography/Typography'
import { Table } from '../../molecules/Table/Table'
import { DataRegion } from '../DataRegion/DataRegion'

interface HotelRoomDetailsProps {
  hotelId: number
}

export function HotelRoomDetails({ hotelId }: HotelRoomDetailsProps) {
  const { t, i18n } = useTranslation()
  const configurations = useQuery({
    queryKey: ['hotels', hotelId, 'room-configs'],
    queryFn: ({ signal }) => hotelService.listRoomConfigs(hotelId, signal),
  })
  const rows = configurations.data?.items ?? []
  const catalog = useRoomOptionCatalog(rows.length > 0)
  const labels = new Map(catalog.data?.map((option) => [option.iri, option]))

  const title = t('web.page.hotels.detail.distribution')
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const percentage = new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'percent', maximumFractionDigits: 1 })
  const total = rows.reduce((sum, row) => sum + row.quantity, 0)

  return (
    <Card className="ui-hotel-detail__section">
      <Typography as="h2" className="ui-dashboard__section-title">{title}</Typography>
      {configurations.isPending ? <DataRegion state="loading" /> : configurations.isError ? (
        <DataRegion state="error"
          message={configurations.error instanceof HttpError ? t(configurations.error.messageKey) : undefined}
          onRetry={() => void configurations.refetch()} />
      ) : rows.length ? (
        <>
          {catalog.isError && <p className="ui-page-subtitle">{t('web.page.hotels.detail.catalogUnavailable')}</p>}
          <Table
            label={title}
            className="ui-dashboard__table"
            rows={rows}
            rowKey={(row) => row.id}
            columns={[
              {
                key: 'type', heading: t('web.page.rooms.field.type'), rowHeader: true,
                render: ({ roomOption }) => labels.get(roomOption)?.type
                  ?? t('web.page.hotels.detail.option', { reference: roomOption.split('/').pop() }),
              },
              {
                key: 'accommodation', heading: t('web.page.rooms.field.accommodation'),
                render: ({ roomOption }) => labels.get(roomOption)?.accommodation
                  ?? t('web.page.dashboard.value.unavailable'),
              },
              {
                key: 'quantity', heading: t('web.page.rooms.field.quantity'), align: 'end',
                render: ({ quantity }) => number.format(quantity),
              },
              {
                key: 'share', heading: t('web.page.hotels.detail.share'), align: 'end',
                render: ({ quantity }) => percentage.format(total ? quantity / total : 0),
              },
            ]}
          />
        </>
      ) : <DataRegion state="empty" message={t('web.page.hotels.detail.noConfigurations')} />}
    </Card>
  )
}
