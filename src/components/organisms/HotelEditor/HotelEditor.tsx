import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { collectPages, HttpError } from '../../../lib/http'
import { catalogService } from '../../../services/catalog.service'
import type { Hotel, HotelInput } from '../../../types/hotel'
import { Button } from '../../atoms/Button/Button'
import { Card } from '../../atoms/Card/Card'
import { Typography } from '../../atoms/Typography/Typography'
import { FormField } from '../../molecules/FormField/FormField'
import { SelectField } from '../../molecules/SelectField/SelectField'
import { DataRegion } from '../DataRegion/DataRegion'

const requiredText = (max: number) => z.string().trim()
  .min(1, 'web.validation.required').max(max, 'web.page.hotels.validation.length')
const positiveInteger = z.number().int().min(1).max(2147483647)
const schema = z.object({
  name: requiredText(150),
  address: requiredText(255),
  taxId: requiredText(30),
  cityId: positiveInteger,
  roomCapacity: positiveInteger,
  imageUrl: z.union([z.literal(''), z.url({ protocol: /^https$/, hostname: z.regexes.domain })
    .max(2048, 'web.page.hotels.validation.length')]),
})
type HotelFields = z.infer<typeof schema>

interface HotelEditorProps {
  hotel?: Hotel
  saving: boolean
  error?: string
  onSave: (input: HotelInput) => void
  onClose: () => void
}

export function HotelEditor({ hotel, saving, error, onSave, onClose }: HotelEditorProps) {
  const { t } = useTranslation()
  const cities = useQuery({
    queryKey: ['catalog', 'cities', 'all'],
    queryFn: ({ signal }) => collectPages(catalogService.cities, signal),
  })
  const defaults = {
    name: hotel?.name ?? '',
    address: hotel?.address ?? '',
    taxId: hotel?.taxId ?? '',
    roomCapacity: hotel?.roomCapacity,
    imageUrl: hotel?.imageUrl ?? '',
  }
  const { register, handleSubmit, formState: { errors } } = useForm<HotelFields>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  })
  const fieldError = (name: keyof HotelFields, fallback?: string) => {
    const issue = errors[name]
    return issue ? t(fallback ?? issue.message ?? 'web.error.validation') : undefined
  }

  if (cities.isPending) return <DataRegion state="loading" />
  if (cities.isError) return (
    <DataRegion state="error" message={cities.error instanceof HttpError ? t(cities.error.messageKey) : undefined}
      onRetry={() => void cities.refetch()} />
  )

  return (
    <form className="ui-hotel-editor" noValidate aria-busy={saving}
      onSubmit={handleSubmit(({ imageUrl, ...input }) => onSave({ ...input, imageUrl: imageUrl || null }))}>
      <Card className="ui-hotel-editor__section">
        <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.create.general')}</Typography>
        <FormField {...register('name')} defaultValue={defaults.name} label={t('web.page.hotels.field.name')} required maxLength={150} error={fieldError('name')} />
        <div className="ui-hotel-editor__grid">
          <SelectField
            {...register('cityId', { valueAsNumber: true })}
            label={t('web.page.hotels.field.city')}
            description={hotel ? t('web.page.hotels.cityRequiredOnEdit') : undefined}
            error={fieldError('cityId', 'web.validation.required')}
            required
          >
            <option value="">{t('web.page.hotels.filter.chooseCity')}</option>
            {cities.data.map(({ id, name, department }) => <option key={id} value={id}>{name} · {department}</option>)}
          </SelectField>
          <FormField {...register('address')} defaultValue={defaults.address} label={t('web.page.hotels.field.address')} required maxLength={255} error={fieldError('address')} />
        </div>
      </Card>
      <div className="ui-hotel-editor__grid">
        <Card className="ui-hotel-editor__section">
          <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.create.tax')}</Typography>
          <FormField {...register('taxId')} defaultValue={defaults.taxId} label={t('web.page.hotels.field.taxId')} required maxLength={30} error={fieldError('taxId')} />
        </Card>
        <Card className="ui-hotel-editor__section">
          <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.create.capacity')}</Typography>
          <FormField {...register('roomCapacity', { valueAsNumber: true })} defaultValue={defaults.roomCapacity} label={t('web.page.hotels.field.capacity')}
            required type="number" min={1} max={2147483647} error={fieldError('roomCapacity', 'web.validation.positive')} />
        </Card>
      </div>
      <Card className="ui-hotel-editor__section">
        <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.hotels.create.photo')}</Typography>
        <FormField {...register('imageUrl')} defaultValue={defaults.imageUrl} label={t('web.page.hotels.field.imageUrl')}
          description={t('web.page.hotels.create.photoUrlHelp')}
          type="url" maxLength={2048} error={fieldError('imageUrl', 'web.page.hotels.validation.image')} />
      </Card>
      {error && <p className="ui-field__error" role="alert">{error}</p>}
      <div className="ui-hotel-editor__actions">
        <Button variant="outline" onClick={onClose} disabled={saving}>{t('web.common.button.cancel')}</Button>
        <Button type="submit" loading={saving} disabled={!cities.data.length}>{t(hotel ? 'web.common.button.save' : 'web.page.hotels.button.create')}</Button>
      </div>
    </form>
  )
}
