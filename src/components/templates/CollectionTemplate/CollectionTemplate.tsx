import type { ComponentProps } from 'react'
import { PageHeader } from '../../molecules/PageHeader/PageHeader'
import { DataRegion } from '../../organisms/DataRegion/DataRegion'

interface CollectionTemplateProps extends ComponentProps<typeof PageHeader> {
  region: ComponentProps<typeof DataRegion>
}

export function CollectionTemplate({ region, ...heading }: CollectionTemplateProps) {
  return (
    <div className="ui-collection-layout">
      <PageHeader {...heading} />
      <DataRegion {...region} />
    </div>
  )
}
