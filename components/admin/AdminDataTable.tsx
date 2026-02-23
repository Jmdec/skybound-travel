'use client'

import { useState } from 'react'

export interface Column<T> {
  key: keyof T
  label: string
  render?: (value: any, row: T) => React.ReactNode
  width?: string
}

interface AdminDataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  actions?: {
    onView?: (item: T) => void
    onEdit?: (item: T) => void
    onDelete?: (item: T) => void
  }
  keyExtractor: (item: T, index: number) => string | number
  loading?: boolean
  searchable?: boolean
  searchFields?: (keyof T)[]
}

export function AdminDataTable<T>({
  columns,
  data,
  actions,
  keyExtractor,
  loading = false,
  searchable = true,
  searchFields = [],
}: AdminDataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredData = searchable
    ? data.filter((item) =>
        searchFields.some((field) =>
          String(item[field]).toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : data

  const hasActions = actions?.onView || actions?.onEdit || actions?.onDelete

  if (loading) {
    return (
      <div className="rounded-2xl border border-sky-100 overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="p-4 border-b border-sky-100 bg-white">
          <div className="h-10 bg-gray-100 rounded-xl animate-pulse w-72" />
        </div>
        <div className="bg-white divide-y divide-gray-100">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 px-6 py-4">
              {[...Array(5)].map((_, j) => (
                <div key={j} className="h-4 bg-gray-100 rounded animate-pulse flex-1" style={{ animationDelay: `${j * 0.05}s` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        .dt-row { transition: background 0.15s ease, transform 0.15s ease; }
        .dt-row:hover { background: linear-gradient(90deg, #f0f9ff, #f0fdf4); }
        .dt-action-btn { transition: all 0.15s ease; }
        .dt-action-btn:hover { transform: scale(1.08); }
        .dt-search:focus { box-shadow: 0 0 0 3px rgba(14,165,233,0.15); }
      `}</style>

      <div className="space-y-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>

        {/* Search bar */}
        {searchable && (
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔍</span>
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="dt-search w-full pl-11 pr-4 py-3 bg-white border border-sky-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-sky-300 transition-all shadow-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-sky-100 shadow-sm shadow-sky-50">
          <table className="w-full">
            <thead>
              <tr style={{ background: 'linear-gradient(90deg, #0c4a6e, #065f46)' }}>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className="px-5 py-3.5 text-left text-xs font-semibold text-sky-100 uppercase tracking-wider"
                    style={{ width: column.width }}
                  >
                    {column.label}
                  </th>
                ))}
                {hasActions && (
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-sky-100 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (hasActions ? 1 : 0)}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <span className="text-4xl">🌐</span>
                      <p className="text-sm font-medium">No results found</p>
                      {searchTerm && (
                        <p className="text-xs">Try a different search term</p>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={keyExtractor(item, index)} className="dt-row">
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className="px-5 py-3.5 text-sm text-gray-600 whitespace-nowrap"
                      >
                        {column.render
                          ? column.render(item[column.key], item)
                          : String(item[column.key])}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          {actions?.onView && (
                            <button
                              onClick={() => actions.onView?.(item)}
                              className="dt-action-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-100 hover:bg-sky-100"
                            >
                              👁 View
                            </button>
                          )}
                          {actions?.onEdit && (
                            <button
                              onClick={() => actions.onEdit?.(item)}
                              className="dt-action-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100"
                            >
                              ✏️ Edit
                            </button>
                          )}
                          {actions?.onDelete && (
                            <button
                              onClick={() => actions.onDelete?.(item)}
                              className="dt-action-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
                            >
                              🗑 Delete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Footer row */}
          {filteredData.length > 0 && (
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-400">
                Showing <span className="font-semibold text-gray-600">{filteredData.length}</span> of{' '}
                <span className="font-semibold text-gray-600">{data.length}</span> records
              </p>
              {searchTerm && filteredData.length !== data.length && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-xs text-sky-600 hover:text-sky-800 font-medium"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}