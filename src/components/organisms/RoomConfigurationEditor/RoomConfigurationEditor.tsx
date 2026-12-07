import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRoomOptionCatalog } from '../../../hooks/useRoomOptionCatalog'
import { HttpError } from '../../../lib/http'
import { notifications } from '../../../lib/notifications'
import { hotelService } from '../../../services/hotel.service'
import type { HotelCapacity } from '../../../types/hotel'
import { Badge } from '../../atoms/Badge/Badge'
import { Button } from '../../atoms/Button/Button'
import { Card } from '../../atoms/Card/Card'
import { Icon } from '../../atoms/Icon/Icon'
import { Typography } from '../../atoms/Typography/Typography'
import { ProgressBar } from '../../molecules/ProgressBar/ProgressBar'
import { StatusBadge } from '../../molecules/StatusBadge/StatusBadge'
import { Table } from '../../molecules/Table/Table'
import { DataRegion } from '../DataRegion/DataRegion'
import { RoomConfigurationForm } from './RoomConfigurationForm'

type Change =
  | { kind: 'create'; roomOptionId: number; quantity: number }
  | { kind: 'update'; configId: number; quantity: number }
  | { kind: 'remove'; configId: number }

interface RoomConfigurationEditorProps {
  capacity: HotelCapacity
}

export function RoomConfigurationEditor({ capacity }: RoomConfigurationEditorProps) {
  const { t, i18n } = useTranslation()
  const client = useQueryClient()
  const [editingId, setEditingId] = useState<number | null>(null)
  const configurations = useQuery({
    queryKey: ['hotels', capacity.hotelId, 'room-configs'],
    queryFn: ({ signal }) => hotelService.listRoomConfigs(capacity.hotelId, signal),
  })
  const catalog = useRoomOptionCatalog()
  const mutation = useMutation({
    mutationFn: async (change: Change) => {
      switch (change.kind) {
        case 'create':
          await hotelService.createRoomConfig({
            hotelId: capacity.hotelId, roomOptionId: change.roomOptionId, quantity: change.quantity,
          })
          break
        case 'update':
          await hotelService.updateRoomConfig(change.configId, { quantity: change.quantity })
          break
        case 'remove':
          await hotelService.removeRoomConfig(change.configId)
          break
      }
    },
    onSuccess: async () => {
      setEditingId(null)
      await Promise.all([
        client.invalidateQueries({ queryKey: ['hotels', capacity.hotelId] }),
        client.invalidateQueries({ queryKey: ['dashboard', 'summary'] }),
      ])
      notifications.success({ titleKey: 'web.page.rooms.saved' })
    },
  })

  const rows = configurations.data?.items ?? []
  const editing = rows.find(({ id }) => id === editingId)
  const usedOptions = new Set(rows.map((row) => row.roomOption))
  const available = (catalog.data ?? []).flatMap(({ id, iri, typeIri, type, accommodation }) =>
    typeIri && type && accommodation && !usedOptions.has(iri) ? [{ id, typeIri, type, accommodation }] : [])
  const labels = new Map(catalog.data?.map((option) => [option.iri, option]))
  const maxQuantity = Math.max(0, capacity.remainingRooms + (editing?.quantity ?? 0))
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)
  const error = mutation.error instanceof HttpError
    ? t(mutation.error.status === 409 && mutation.variables?.kind === 'create'
      ? 'web.page.rooms.duplicate' : mutation.error.messageKey)
    : mutation.error ? t('web.error.generic') : undefined
  const title = t('web.page.hotels.detail.distribution')

  function chooseEdit(id: number | null) {
    mutation.reset()
    setEditingId(id)
  }

  async function save(quantity: number, option?: number) {
    if (!editing && option === undefined) return false

    try {
      if (editing) await mutation.mutateAsync({ kind: 'update', configId: editing.id, quantity })
      else if (option !== undefined) await mutation.mutateAsync({ kind: 'create', roomOptionId: option, quantity })
      return true
    } catch {
      return false
    }
  }

  async function remove(configId: number) {
    const confirmed = await notifications.confirm({
      destructive: true,
      titleKey: 'web.page.rooms.remove.title',
      messageKey: 'web.page.rooms.remove.description',
    })
    if (confirmed) mutation.mutate({ kind: 'remove', configId })
  }

  if (configurations.isPending) return <DataRegion state="loading" />
  if (configurations.isError) return (
    <DataRegion
      state="error"
      message={configurations.error instanceof HttpError ? t(configurations.error.messageKey) : undefined}
      onRetry={() => void configurations.refetch()}
    />
  )

  return (
    <div className="ui-room-editor">
      <div className="ui-room-editor__main">
        <Card className="ui-hotel-detail__section">
          <Typography as="h2" className="ui-dashboard__section-title">
            {t(editing ? 'web.page.rooms.editTitle' : 'web.page.rooms.addTitle')}
          </Typography>
          {editing || (available.length > 0 && maxQuantity > 0) ? (
            <RoomConfigurationForm
              key={editing?.id ?? 'new'}
              options={available}
              quantity={editing?.quantity}
              maxQuantity={maxQuantity}
              busy={mutation.isPending}
              onSave={save}
              onCancel={() => chooseEdit(null)}
            />
          ) : catalog.isPending ? <DataRegion state="loading" /> : catalog.isError ? (
            <DataRegion state="error" message={t('web.page.rooms.catalogUnavailable')} onRetry={() => void catalog.refetch()} />
          ) : (
            <Typography variant="subtitle">
              {t(maxQuantity === 0 ? 'web.page.rooms.fullCapacity' : 'web.page.rooms.noCombinations')}
            </Typography>
          )}
          {error && <p className="ui-field__error" role="alert">{error}</p>}
        </Card>

        <Card className="ui-hotel-detail__section">
          <div className="ui-room-editor__heading">
            <Typography as="h2" className="ui-dashboard__section-title">{title}</Typography>
            <Badge>{t('web.page.rooms.combinations', { count: rows.length })}</Badge>
          </div>
          {rows.length ? (
            <Table
              label={title}
              className="ui-room-editor__table"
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
                  render: ({ roomOption }) => labels.get(roomOption)?.accommodation ?? t('web.page.dashboard.value.unavailable'),
                },
                {
                  key: 'quantity', heading: t('web.page.rooms.field.quantity'), align: 'end',
                  render: ({ quantity }) => number.format(quantity),
                },
                {
                  key: 'actions', heading: t('web.page.hotels.actions'),
                  render: (row) => (
                    <div className="ui-room-editor__actions">
                      <Button variant="ghost" size="icon" disabled={mutation.isPending}
                        aria-label={t('web.page.rooms.editRow', { id: row.id })}
                        onClick={() => chooseEdit(row.id)}>
                        <Icon name="pencil" />
                      </Button>
                      <Button variant="ghost" size="icon" disabled={mutation.isPending}
                        aria-label={t('web.page.rooms.removeRow', { id: row.id })}
                        onClick={() => void remove(row.id)}>
                        <Icon name="trash" />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          ) : <DataRegion state="empty" message={t('web.page.hotels.detail.noConfigurations')} />}
        </Card>
      </div>

      <aside className="ui-room-editor__summary">
        <Card className="ui-hotel-detail__section">
          <div className="ui-room-editor__heading">
            <Typography as="h2" className="ui-dashboard__section-title">{t('web.page.rooms.summary')}</Typography>
            <StatusBadge status={capacity.remainingRooms === 0 ? 'complete' : 'incomplete'} />
          </div>
          <dl className="ui-hotel-detail__fields">
            <div><dt>{t('web.page.hotels.field.capacity')}</dt><dd>{number.format(capacity.roomCapacity)}</dd></div>
            <div><dt>{t('web.page.dashboard.card.configured')}</dt><dd>{number.format(capacity.configuredRooms)}</dd></div>
            <div><dt>{t('web.page.dashboard.card.remaining')}</dt><dd>{number.format(capacity.remainingRooms)}</dd></div>
          </dl>
          <ProgressBar configured={capacity.configuredRooms} capacity={capacity.roomCapacity} />
        </Card>
      </aside>
    </div>
  )
}
