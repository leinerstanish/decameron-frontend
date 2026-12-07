import type { Key, ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import { Icon } from '../../atoms/Icon/Icon'

export interface TableSort<ColumnKey extends string> {
  key: ColumnKey
  direction: 'ascending' | 'descending'
}

export interface TableColumn<Row, ColumnKey extends string = string> {
  key: string
  heading: string
  render: (row: Row) => ReactNode
  sortKey?: ColumnKey
  align?: 'end'
  rowHeader?: boolean
  className?: string
}

interface TableProps<Row, ColumnKey extends string> {
  label: string
  columns: readonly TableColumn<Row, ColumnKey>[]
  rows: readonly Row[]
  rowKey: (row: Row) => Key
  className?: string
  sort?: TableSort<ColumnKey>
  onSort?: (key: ColumnKey) => void
}

export function Table<Row, ColumnKey extends string = string>({
  label, columns, rows, rowKey, className, sort, onSort,
}: TableProps<Row, ColumnKey>) {
  return (
    <div className="ui-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className={cn('ui-table', className)} aria-label={label}>
        <thead>
          <tr>
            {columns.map(({ key, heading, className, align, sortKey }) => {
              const direction = sortKey && sortKey === sort?.key ? sort.direction : undefined
              return (
                <th
                  key={key}
                  scope="col"
                  className={cn(align && 'ui-table__cell--end', className)}
                  aria-sort={direction}
                >
                  {sortKey && onSort ? (
                    <button type="button" className="ui-table__sort" onClick={() => onSort(sortKey)}>
                      {heading}
                      <Icon name={direction === 'ascending' ? 'sortUp' : direction === 'descending' ? 'sortDown' : 'sort'} />
                    </button>
                  ) : heading}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => {
                const Cell = column.rowHeader ? 'th' : 'td'
                return (
                  <Cell
                    key={column.key}
                    scope={column.rowHeader ? 'row' : undefined}
                    className={cn(column.align && 'ui-table__cell--end', column.className)}
                  >
                    {column.render(row)}
                  </Cell>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
