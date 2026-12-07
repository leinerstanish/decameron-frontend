import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '../../atoms/Button/Button'
import { FormField } from '../../molecules/FormField/FormField'
import { SelectField } from '../../molecules/SelectField/SelectField'

interface RoomCombination {
  id: number
  typeIri: string
  type: string
  accommodation: string
}

interface RoomConfigurationFormProps {
  options: RoomCombination[]
  quantity?: number
  maxQuantity: number
  busy: boolean
  onSave: (quantity: number, option?: number) => Promise<boolean>
  onCancel: () => void
}

interface Fields {
  typeIri: string
  option: string
  quantity: number
}

export function RoomConfigurationForm({
  options, quantity, maxQuantity, busy, onSave, onCancel,
}: RoomConfigurationFormProps) {
  const { t } = useTranslation()
  const editing = quantity !== undefined
  const schema = z.object({
    typeIri: z.string(),
    option: z.string(),
    quantity: z.number().int().positive(),
  }).superRefine((data, context) => {
    if (data.quantity > maxQuantity) {
      context.addIssue({ code: 'custom', path: ['quantity'], message: 'web.page.rooms.capacityLimit' })
    }
    if (!editing && !options.some((option) => option.id === Number(data.option) && option.typeIri === data.typeIri)) {
      context.addIssue({ code: 'custom', path: ['option'], message: 'web.validation.required' })
    }
  })
  const { register, control, setValue, handleSubmit, reset, formState: { errors } } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: { typeIri: '', option: '', quantity },
  })
  const typeIri = useWatch({ control, name: 'typeIri' })
  const types = new Map(options.map((option) => [option.typeIri, option.type]))
  const allowedOptions = options.filter((option) => option.typeIri === typeIri)

  return (
    <form
      className="ui-room-editor__form"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        if (await onSave(values.quantity, editing ? undefined : Number(values.option)) && !editing) {
          reset()
        }
      })}
    >
      {!editing && (
        <>
          <SelectField
            {...register('typeIri', { onChange: () => setValue('option', '') })}
            label={t('web.page.rooms.field.type')}
            disabled={busy}
            required
          >
            <option value="">{t('web.page.rooms.selectType')}</option>
            {[...types].map(([iri, type]) => <option key={iri} value={iri}>{type}</option>)}
          </SelectField>
          <SelectField {...register('option')} label={t('web.page.rooms.field.accommodation')}
            disabled={!typeIri || busy} required
            error={errors.option?.message && t(errors.option.message)}>
            <option value="">{t('web.page.rooms.selectAccommodation')}</option>
            {allowedOptions.map((option) => <option key={option.id} value={option.id}>{option.accommodation}</option>)}
          </SelectField>
        </>
      )}
      <FormField {...register('quantity', { valueAsNumber: true })}
        label={t('web.page.rooms.field.quantity')} type="number" min={1} max={maxQuantity} required disabled={busy}
        error={errors.quantity && (errors.quantity.message === 'web.page.rooms.capacityLimit'
          ? t(errors.quantity.message, { quantity: maxQuantity })
          : t('web.validation.positive'))} />
      <div className="ui-room-editor__actions">
        {editing && <Button variant="outline" onClick={onCancel} disabled={busy}>{t('web.common.button.cancel')}</Button>}
        <Button type="submit" loading={busy}>
          {t(editing ? 'web.common.button.save' : 'web.page.rooms.add')}
        </Button>
      </div>
    </form>
  )
}
