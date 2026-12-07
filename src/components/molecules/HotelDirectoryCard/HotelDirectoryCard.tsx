import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { HotelInventoryRow } from '../../../hooks/useHotelInventory'
import { portalHotelPath } from '../../../router/navigation'
import { Card } from '../../atoms/Card/Card'
import { Icon } from '../../atoms/Icon/Icon'
import { Image } from '../../atoms/Image/Image'
import { Typography } from '../../atoms/Typography/Typography'
import { StatusBadge } from '../StatusBadge/StatusBadge'

export function HotelDirectoryCard({ hotel, city, configured }: HotelInventoryRow) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.resolvedLanguage)

  return (
    <Card className="ui-directory-card">
      <Image
        src={hotel.imageUrl}
        alt=""
        fallback={
          <>
            <img src={`${import.meta.env.BASE_URL}images/hotels/default-hotel.webp`} alt="" loading="lazy" decoding="async" />
            <span className="ui-directory-card__image-note">{t('web.page.portal.illustrativeImage')}</span>
          </>
        }
        className="ui-directory-card__image"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
      <div className="ui-directory-card__body">
        <header>
          <div className="ui-directory-card__header">
            {city && <span className="ui-directory-card__city"><Icon name="location" />{city}</span>}
            <StatusBadge status={configured === hotel.roomCapacity ? 'complete' : 'incomplete'} />
          </div>
          <Typography as="h2" className="ui-dashboard__section-title">{hotel.name}</Typography>
          <Typography variant="subtitle">{hotel.address}</Typography>
        </header>
        <dl className="ui-directory-card__metrics">
          <div>
            <dt>{t('web.page.dashboard.card.capacity')}</dt>
            <dd>{number.format(hotel.roomCapacity)}</dd>
          </div>
          <div>
            <dt>{t('web.page.hotels.table.configured')}</dt>
            <dd>{number.format(configured)}</dd>
          </div>
        </dl>
        <Link className="ui-button ui-button--outline ui-directory-card__link" to={portalHotelPath(hotel.id)}
          aria-label={t('web.page.hotels.action.view', { name: hotel.name })}>
          {t('web.page.portal.viewHotel')}<Icon name="right" />
        </Link>
      </div>
    </Card>
  )
}
