import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/atoms/Icon/Icon'
import { PageHeader } from '../../components/molecules/PageHeader/PageHeader'
import { DataRegion } from '../../components/organisms/DataRegion/DataRegion'
import { HotelEditor } from '../../components/organisms/HotelEditor/HotelEditor'
import { HttpError } from '../../lib/http'
import { notifications } from '../../lib/notifications'
import { routes } from '../../router/navigation'
import { hotelService } from '../../services/hotel.service'
import type { HotelInput } from '../../types/hotel'

export default function HotelFormPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hotelId } = useParams()
  const editing = hotelId !== undefined
  const id = Number(hotelId)
  const validId = editing && /^\d+$/.test(hotelId) && Number.isSafeInteger(id) && id > 0
  const hotel = useQuery({
    queryKey: ['hotels', id, 'item'],
    queryFn: ({ signal }) => hotelService.get(id, signal),
    enabled: validId,
  })
  const save = useMutation({
    mutationFn: (input: HotelInput) => editing ? hotelService.update(id, input) : hotelService.create(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['hotels'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] }),
      ])
      notifications.success({
        titleKey: editing ? 'web.page.hotels.edit.success' : 'web.page.hotels.create.success',
      })
      void navigate(routes.hotels, { replace: true })
    },
  })
  const error = save.error instanceof HttpError
    ? t(save.error.status === 409 ? 'web.page.hotels.create.duplicate' : save.error.messageKey)
    : save.error ? t('web.error.generic') : undefined

  return (
    <div className="ui-hotel-registration">
      <Link className="ui-hotel-registration__back" to={routes.hotels}>
        <Icon name="left" />{t('web.page.hotels.create.back')}
      </Link>
      <PageHeader
        title={t(editing ? 'web.page.hotels.button.edit' : 'web.page.hotels.create.title')}
        description={t(editing ? 'web.page.hotels.edit.description' : 'web.page.hotels.create.description')}
      />
      {editing && !validId ? <DataRegion state="empty" message={t('web.error.notFound')} /> : editing && hotel.isError ? (
        <DataRegion
          state="error"
          message={hotel.error instanceof HttpError ? t(hotel.error.messageKey) : undefined}
          onRetry={() => void hotel.refetch()}
        />
      ) : editing && !hotel.data ? <DataRegion state="loading" /> : (
        <HotelEditor
          key={hotelId ?? 'create'}
          hotel={hotel.data}
          saving={save.isPending}
          error={error}
          onSave={save.mutate}
          onClose={() => void navigate(routes.hotels)}
        />
      )}
    </div>
  )
}
