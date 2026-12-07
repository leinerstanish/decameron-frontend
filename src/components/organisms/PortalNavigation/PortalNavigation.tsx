import { WorkspaceNavigation, type WorkspaceNavigationItem } from '../WorkspaceNavigation/WorkspaceNavigation'

interface PortalNavigationProps {
  items: readonly WorkspaceNavigationItem[]
}

export function PortalNavigation({ items }: PortalNavigationProps) {
  return (
    <div className="ui-portal-navigation">
      <WorkspaceNavigation items={items} />
    </div>
  )
}
