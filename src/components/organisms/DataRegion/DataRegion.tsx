import type { ComponentProps, ReactNode } from 'react'
import { EmptyState } from '../../molecules/EmptyState/EmptyState'
import { ErrorState } from '../../molecules/ErrorState/ErrorState'
import { LoadingState } from '../../molecules/LoadingState/LoadingState'
import { Pagination } from '../../molecules/Pagination/Pagination'

type DataRegionProps = { toolbar?: ReactNode } & (
  | { state: 'loading'; message?: string }
  | { state: 'error'; message?: string; onRetry: () => void }
  | { state: 'empty'; message?: string; action?: ReactNode }
  | { state: 'ready'; children: ReactNode; pagination?: ComponentProps<typeof Pagination> }
)

export function DataRegion(props: DataRegionProps) {
  return (
    <div className="ui-data-region">
      {props.toolbar && <div className="ui-data-region__toolbar">{props.toolbar}</div>}
      {props.state === 'loading' && <LoadingState label={props.message} />}
      {props.state === 'error' && <ErrorState message={props.message} onRetry={props.onRetry} />}
      {props.state === 'empty' && <EmptyState message={props.message} action={props.action} />}
      {props.state === 'ready' && (
        <>
          {props.children}
          {props.pagination && <Pagination {...props.pagination} />}
        </>
      )}
    </div>
  )
}
