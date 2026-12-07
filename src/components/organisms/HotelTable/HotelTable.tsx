import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { hotelDetailPath, hotelEditPath } from '../../../router/navigation'
import type { HotelInventoryRow } from '../../../hooks/useHotelInventory'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { Table, type TableColumn, type TableSort } from '../../molecules/Table/Table'

export type HotelRow = HotelInventoryRow

export type HotelSortKey = 'name' | 'city' | 'capacity' | 'configured'

interface HotelTableProps {
  rows: HotelRow[]
  sort: TableSort<HotelSortKey>
  onSort: (key: HotelSortKey) => void
  onDelete: (hotel: HotelRow) => void
}

export function HotelTable({ rows, sort, onSort, onDelete }: HotelTableProps) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const percent = new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'percent', maximumFractionDigits: 1 })
  const columns: TableColumn<HotelRow, HotelSortKey>[] = [
    {
      key: 'name', heading: t('web.page.hotels.field.name'), sortKey: 'name', rowHeader: true,
      className: 'ui-hotel-table__name', render: ({ hotel }) => hotel.name,
    },
    {
      key: 'city', heading: t('web.page.hotels.field.city'), sortKey: 'city',
      render: ({ city }) => city ?? t('web.page.dashboard.value.unavailable'),
    },
    {
      key: 'address', heading: t('web.page.hotels.field.address'),
      className: 'ui-hotel-table__address', render: ({ hotel }) => hotel.address,
    },
    {
      key: 'taxId', heading: t('web.page.hotels.field.taxId'),
      className: 'ui-hotel-table__tax-id', render: ({ hotel }) => hotel.taxId,
    },
    {
      key: 'capacity', heading: t('web.page.hotels.table.capacity'), sortKey: 'capacity', align: 'end',
      render: ({ hotel }) => number.format(hotel.roomCapacity),
    },
    {
      key: 'configured', heading: t('web.page.hotels.table.configured'), sortKey: 'configured', align: 'end',
      render: ({ configured }) => number.format(configured),
    },
    {
      key: 'progress', heading: t('web.page.hotels.progress'),
      render: ({ hotel, configured }) => {
        const ratio = hotel.roomCapacity > 0 ? configured / hotel.roomCapacity : 0

        return (
          <div className="ui-hotel-table__progress" data-complete={ratio === 1}>
            <progress className="ui-progress__bar" max={1} value={ratio} aria-hidden="true" />
            <span>{percent.format(ratio)}</span>
          </div>
        )
      },
    },
    {
      key: 'actions', heading: t('web.page.hotels.actions'),
      render: (row) => (
        <div className="ui-hotel-table__actions">
          <Link className="ui-button ui-button--ghost ui-button--icon" to={hotelDetailPath(row.hotel.id)}
            aria-label={t('web.page.hotels.action.view', { name: row.hotel.name })}
            title={t('web.page.hotels.action.view', { name: row.hotel.name })}>
            <Icon name="eye" />
          </Link>
          <Link className="ui-button ui-button--ghost ui-button--icon" to={hotelEditPath(row.hotel.id)}
            aria-label={t('web.page.hotels.action.edit', { name: row.hotel.name })}
            title={t('web.page.hotels.action.edit', { name: row.hotel.name })}>
            <Icon name="pencil" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('web.page.hotels.action.delete', { name: row.hotel.name })}
            title={t('web.page.hotels.action.delete', { name: row.hotel.name })}
            data-action="delete"
            onClick={() => onDelete(row)}
          >
            <Icon name="trash" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <Table
      label={t('web.page.hotels.title')}
      className="ui-hotel-table"
      columns={columns}
      rows={rows}
      rowKey={({ hotel }) => hotel.id}
      sort={sort}
      onSort={onSort}
    />
  )
}
