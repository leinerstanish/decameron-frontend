import { Outlet } from 'react-router-dom'
import { OperationsTemplate } from '../OperationsTemplate/OperationsTemplate'

export function AdminLayout() {
  return <OperationsTemplate area="administration"><Outlet /></OperationsTemplate>
}
