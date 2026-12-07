import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { HotelInventoryRow } from '../../../hooks/useHotelInventory'
import { portalHotelPath } from '../../../router/navigation'
import { Card } from '../../atoms/Card/Card'
import { HotelDirectoryCard } from '../../molecules/HotelDirectoryCard/HotelDirectoryCard'
import { Table } from '../../molecules/Table/Table'

interface HotelDirectoryResultsProps {
  rows: readonly HotelInventoryRow[]
  view: 'grid' | 'table'
}

export function HotelDirectoryResults({ rows, view }: HotelDirectoryResultsProps) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)

  if (view === 'grid') {
    return (
      <div className="ui-directory-grid">
        {rows.map((row) => <HotelDirectoryCard key={row.hotel.id} {...row} />)}
      </div>
    )
  }

  return (
    <Card className="ui-directory-table">
      <Table
        label={t('web.page.portal.title')}
        rows={rows}
        rowKey={({ hotel }) => hotel.id}
        columns={[
          { key: 'name', heading: t('web.page.hotels.field.name'), rowHeader: true, render: ({ hotel }) => hotel.name },
          { key: 'city', heading: t('web.page.hotels.field.city'), render: ({ city }) => city ?? t('web.page.dashboard.value.unavailable') },
          { key: 'address', heading: t('web.page.hotels.field.address'), render: ({ hotel }) => hotel.address },
          { key: 'capacity', heading: t('web.page.dashboard.card.capacity'), align: 'end', render: ({ hotel }) => number.format(hotel.roomCapacity) },
          { key: 'configured', heading: t('web.page.hotels.table.configured'), align: 'end', render: ({ configured }) => number.format(configured) },
          {
            key: 'view', heading: t('web.page.hotels.actions'),
            render: ({ hotel }) => (
              <Link className="ui-button ui-button--outline ui-button--sm ui-directory-table__link"
                to={portalHotelPath(hotel.id)} aria-label={t('web.page.hotels.action.view', { name: hotel.name })}>
                {t('web.page.portal.viewHotel')}
              </Link>
            ),
          },
        ]}
      />
    </Card>
  )
}
