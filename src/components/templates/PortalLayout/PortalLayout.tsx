import { Outlet } from 'react-router-dom'
import { OperationsTemplate } from '../OperationsTemplate/OperationsTemplate'

export function PortalLayout() {
  return <OperationsTemplate area="portal"><Outlet /></OperationsTemplate>
}
