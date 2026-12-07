import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/atoms/Button/Button'
import { Card } from '../../components/atoms/Card/Card'
import { Icon } from '../../components/atoms/Icon/Icon'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { Pagination } from '../../components/molecules/Pagination/Pagination'
import { SearchField } from '../../components/molecules/SearchField/SearchField'
import { SelectField } from '../../components/molecules/SelectField/SelectField'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { HotelDirectoryResults } from '../../components/organisms/HotelDirectoryResults/HotelDirectoryResults'
import { normalizeHotelSearch, useHotelInventory } from '../../hooks/useHotelInventory'
import { HttpError } from '../../lib/http'

const pageSize = 6

export default function PortalPage() {
  const { t, i18n } = useTranslation()
  const [params, setParams] = useSearchParams()
  const { hotels, dashboard, rows, cities } = useHotelInventory()
  const search = params.get('q') ?? ''
  const city = params.get('city') ?? ''
  const sort = params.get('sort') ?? 'name'
  const view = params.get('view') === 'table' ? 'table' : 'grid'
  const term = normalizeHotelSearch(search)
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const collator = new Intl.Collator(i18n.resolvedLanguage, { sensitivity: 'base', numeric: true })
  const filtered = rows.filter((row) => (!city || row.city === city)
    && (!term || [row.hotel.name, row.city ?? '', row.hotel.address].some((value) => normalizeHotelSearch(value).includes(term))))
    .sort((left, right) => {
      const difference = left.hotel.roomCapacity - right.hotel.roomCapacity
      if (difference && sort === 'capacity-asc') return difference
      if (difference && sort === 'capacity-desc') return -difference
      return collator.compare(left.hotel.name, right.hotel.name)
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const requestedPage = Number(params.get('page'))
  const page = Math.min(totalPages, Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1)
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  const error = hotels.error ?? dashboard.error

  function update(key: 'q' | 'city' | 'sort' | 'view' | 'page', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'q' || key === 'city' || key === 'sort') next.delete('page')
    setParams(next, { replace: true })
  }

  function resetFilters() {
    const next = new URLSearchParams()
    if (view === 'table') next.set('view', view)
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader
        title={t('web.page.portal.title')}
        description={t('web.page.portal.description')}
        actions={
          <div className="ui-directory-switch" role="group" aria-label={t('web.page.portal.viewMode')}>
            {(['grid', 'table'] as const).map((mode) => (
              <Button key={mode} size="sm" variant={view === mode ? 'secondary' : 'ghost'}
                aria-pressed={view === mode} onClick={() => update('view', mode === 'table' ? mode : '')}>
                <Icon name={mode === 'grid' ? 'grid' : 'list'} />
                {t(`web.page.portal.view.${mode}`)}
              </Button>
            ))}
          </div>
        }
      />

      <Card className="ui-hotel-filters">
        <SearchField value={search} onValueChange={(value) => update('q', value)}
          placeholder={t('web.page.portal.search')} />
        <SelectField label={t('web.page.hotels.field.city')} value={city}
          description={t('web.page.hotels.filter.cityCoverage')}
          disabled={!cities.length && !city} onChange={(event) => update('city', event.currentTarget.value)}>
          <option value="">{t('web.page.hotels.filter.allCities')}</option>
          {[...new Set([...cities, ...(city ? [city] : [])])].sort(collator.compare).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </SelectField>
        <SelectField label={t('web.page.portal.sort.label')} value={sort} onChange={(event) => update('sort', event.currentTarget.value)}>
          <option value="name">{t('web.page.portal.sort.name')}</option>
          <option value="capacity-desc">{t('web.page.portal.sort.desc')}</option>
          <option value="capacity-asc">{t('web.page.portal.sort.asc')}</option>
        </SelectField>
      </Card>

      {hotels.data && dashboard.data ? visible.length ? (
        <>
          <HotelDirectoryResults rows={visible} view={view} />
          <div className="ui-directory-results">
            <p role="status">
              {t('web.page.hotels.results', { shown: number.format(visible.length), total: number.format(filtered.length) })}
            </p>
            <Pagination page={page} totalPages={totalPages} onPageChange={(value) => update('page', String(value))} />
          </div>
        </>
      ) : (
        <Card>
          <DataRegion state="empty" message={t('web.page.portal.empty')}
            action={search || city ? <Button variant="outline" onClick={resetFilters}>{t('web.page.portal.reset')}</Button> : undefined} />
        </Card>
      ) : error ? (
        <DataRegion state="error" message={error instanceof HttpError ? t(error.messageKey) : undefined}
          onRetry={() => { void hotels.refetch(); void dashboard.refetch() }} />
      ) : <DataRegion state="loading" />}
    </>
  )
}
