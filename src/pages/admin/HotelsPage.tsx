import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '../../components/atoms/Button/Button'
import { Card } from '../../components/atoms/Card/Card'
import { Icon } from '../../components/atoms/Icon/Icon'
import { Typography } from '../../components/atoms/Typography/Typography'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { SearchField } from '../../components/molecules/SearchField/SearchField'
import { SelectField } from '../../components/molecules/SelectField/SelectField'
import type { TableSort } from '../../components/molecules/Table/Table'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { HotelTable, type HotelRow, type HotelSortKey } from '../../components/organisms/HotelTable/HotelTable'
import { normalizeHotelSearch, useHotelInventory } from '../../hooks/useHotelInventory'
import { HttpError } from '../../lib/http'
import { routes } from '../../router/navigation'
import { hotelService } from '../../services/hotel.service'

const pageSize = 10
const sortValue = {
  name: (row: HotelRow) => row.hotel.name,
  city: (row: HotelRow) => row.city ?? '',
  capacity: (row: HotelRow) => row.hotel.roomCapacity,
  configured: (row: HotelRow) => row.configured,
} satisfies Record<HotelSortKey, (row: HotelRow) => string | number>

export default function HotelsPage() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<TableSort<HotelSortKey>>({ key: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<HotelRow | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dialogTitleId = useId()
  const { hotels, dashboard, rows, cities } = useHotelInventory()

  const remove = useMutation({ mutationFn: hotelService.remove, onSuccess: refresh })
  const saving = remove.isPending

  async function refresh() {
    setSelected(null)
    setPage(1)
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['hotels'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] }),
    ])
  }

  function openDelete(row: HotelRow) {
    remove.reset()
    setSelected(row)
  }

  function changeSort(key: HotelSortKey) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'ascending' ? 'descending' : 'ascending',
    }))
    setPage(1)
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (selected && dialog && !dialog.open) dialog.showModal()
    if (!selected && dialog?.open) dialog.close()
  }, [selected])

  const title = t('web.page.hotels.title')
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const knownCities = cities.sort((left, right) => left.localeCompare(right, i18n.resolvedLanguage))
  const term = normalizeHotelSearch(search)
  const collator = new Intl.Collator(i18n.resolvedLanguage, { sensitivity: 'base', numeric: true })
  const filtered = rows.filter((row) => {
    const complete = row.configured === row.hotel.roomCapacity
    return (!term || [row.hotel.name, row.city ?? '', row.hotel.taxId].some((field) => normalizeHotelSearch(field).includes(term)))
      && (!city || row.city === city)
      && (!status || status === (complete ? 'complete' : 'incomplete'))
  }).sort((left, right) => {
    if (sort.key === 'city' && Boolean(left.city) !== Boolean(right.city)) return left.city ? -1 : 1

    const a = sortValue[sort.key](left)
    const b = sortValue[sort.key](right)
    const comparison = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : collator.compare(String(a), String(b))
    return sort.direction === 'ascending' ? comparison : -comparison
  })
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const queryError = hotels.error ?? dashboard.error
  const error = remove.error
  const errorMessage = error ? t(error instanceof HttpError ? error.messageKey : 'web.error.generic') : undefined

  return (
    <>
      <PageHeader
        title={title}
        description={t('web.page.hotels.subtitle')}
        actions={
          <Link className="ui-button ui-button--primary" to={routes.createHotel}>
            <Icon name="plus" />{t('web.page.hotels.button.create')}
          </Link>
        }
      />

      <Card className="ui-hotel-filters">
        <SearchField
          value={search}
          onValueChange={(value) => { setSearch(value); setPage(1) }}
          placeholder={t('web.page.hotels.filter.search')}
        />
        <SelectField label={t('web.page.hotels.field.city')}
          description={t('web.page.hotels.filter.cityCoverage')}
          value={city} disabled={!knownCities.length}
          onChange={(event) => { setCity(event.currentTarget.value); setPage(1) }}>
          <option value="">{t('web.page.hotels.filter.allCities')}</option>
          {knownCities.map((name) => <option key={name} value={name}>{name}</option>)}
        </SelectField>
        <SelectField label={t('web.page.hotels.filter.status')} value={status}
          onChange={(event) => { setStatus(event.currentTarget.value); setPage(1) }}>
          <option value="">{t('web.page.hotels.filter.allStatuses')}</option>
          <option value="complete">{t('web.page.hotels.status.complete')}</option>
          <option value="incomplete">{t('web.page.hotels.status.incomplete')}</option>
        </SelectField>
      </Card>

      <Card className="ui-hotel-list">
        {hotels.data && dashboard.data ? (
          visible.length ? (
            <DataRegion state="ready" pagination={{ page: currentPage, totalPages, onPageChange: setPage }}>
              <HotelTable
                rows={visible}
                sort={sort}
                onSort={changeSort}
                onDelete={openDelete}
              />
              <p className="ui-hotel-list__count" role="status">{t('web.page.hotels.results', {
                shown: number.format(visible.length),
                total: number.format(filtered.length),
              })}</p>
            </DataRegion>
          ) : <DataRegion state="empty" />
        ) : queryError ? (
          <DataRegion state="error"
            message={queryError instanceof HttpError ? t(queryError.messageKey) : undefined}
            onRetry={() => { void hotels.refetch(); void dashboard.refetch() }} />
        ) : <DataRegion state="loading" />}
      </Card>

      <dialog
        ref={dialogRef}
        className="ui-hotel-dialog"
        aria-labelledby={dialogTitleId}
        onCancel={(event) => {
          event.preventDefault()
          if (!saving) setSelected(null)
        }}
      >
        {selected && (
          <>
            <div className="ui-hotel-dialog__header">
              <Typography as="h2" id={dialogTitleId} className="ui-dashboard__section-title">
                {t('web.page.hotels.button.delete')}
              </Typography>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('web.common.button.cancel')}
                disabled={saving}
                onClick={() => setSelected(null)}
              >
                <Icon name="close" />
              </Button>
            </div>
            <Typography>{t('web.page.hotels.delete.confirmation', { name: selected.hotel.name })}</Typography>
            {errorMessage && <p className="ui-field__error" role="alert">{errorMessage}</p>}
            <div className="ui-hotel-dialog__actions">
              <Button variant="outline" disabled={saving} onClick={() => setSelected(null)}>{t('web.common.button.cancel')}</Button>
              <Button variant="danger" loading={saving} onClick={() => remove.mutate(selected.hotel.id)}>
                {t('web.page.hotels.button.delete')}
              </Button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
