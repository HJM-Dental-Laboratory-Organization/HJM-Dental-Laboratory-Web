import React, { useState, useMemo, useCallback } from 'react';
import { Button } from '../ui/button';

/**
 * Column definition for DataTable
 */
export interface DataTableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

/**
 * Row action definition
 */
export interface RowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (row: T) => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  className?: string;
}

/**
 * DataTable props
 */
export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: string;
  loadingMessage?: string;
  onSort?: (sortBy: keyof T, sortOrder: 'asc' | 'desc') => void;
  onFilter?: (filters: Record<string, any>) => void;
  sortBy?: keyof T;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
  rowActions?: RowAction<T>[];
  selectable?: boolean;
  onRowSelect?: (selectedRows: T[]) => void;
  selectedRows?: T[];
  rowKey?: keyof T;
  className?: string;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  striped?: boolean;
  hover?: boolean;
  compact?: boolean;
}

/**
 * DataTable Component
 * 
 * A reusable, flexible table component with support for:
 * - Sorting by columns
 * - Filtering data
 * - Row selection
 * - Row actions (edit, delete, view)
 * - Loading and empty states
 * - Responsive design
 * - Customizable styling
 * 
 * @example
 * ```tsx
 * const columns: DataTableColumn<User>[] = [
 *   { key: 'name', label: 'Name', sortable: true },
 *   { key: 'email', label: 'Email', sortable: true },
 *   { key: 'role', label: 'Role', sortable: true },
 * ];
 * 
 * const actions: RowAction<User>[] = [
 *   { label: 'Edit', onClick: (row) => handleEdit(row) },
 *   { label: 'Delete', onClick: (row) => handleDelete(row), variant: 'destructive' },
 * ];
 * 
 * <DataTable
 *   columns={columns}
 *   data={users}
 *   rowActions={actions}
 *   sortBy="name"
 *   sortOrder="asc"
 *   onSort={handleSort}
 * />
 * ```
 */
const DataTableComponent = React.forwardRef<HTMLTableElement, DataTableProps<any>>(
  (
    {
      columns,
      data,
      loading = false,
      empty = false,
      emptyMessage = 'No data available',
      loadingMessage = 'Loading...',
      onSort,
      onFilter,
      sortBy,
      sortOrder = 'asc',
      filters = {},
      rowActions = [],
      selectable = false,
      onRowSelect,
      selectedRows = [],
      rowKey = 'id',
      className = '',
      headerClassName = '',
      rowClassName = '',
      cellClassName = '',
      striped = true,
      hover = true,
      compact = false,
    },
    ref
  ) => {
    const [localSortBy, setLocalSortBy] = useState<keyof any | null>(sortBy || null);
    const [localSortOrder, setLocalSortOrder] = useState<'asc' | 'desc'>(sortOrder);
    const [localSelectedRows, setLocalSelectedRows] = useState<any[]>(selectedRows);

    /**
     * Handle column sort
     */
    const handleSort = useCallback(
      (column: DataTableColumn<any>) => {
        if (!column.sortable) return;

        let newSortOrder: 'asc' | 'desc' = 'asc';
        if (localSortBy === column.key && localSortOrder === 'asc') {
          newSortOrder = 'desc';
        }

        setLocalSortBy(column.key);
        setLocalSortOrder(newSortOrder);

        if (onSort) {
          onSort(column.key, newSortOrder);
        }
      },
      [localSortBy, localSortOrder, onSort]
    );

    /**
     * Handle row selection
     */
    const handleRowSelect = useCallback(
      (row: any) => {
        let newSelectedRows: any[];
        const isSelected = localSelectedRows.some(
          (r) => r[rowKey as string] === row[rowKey as string]
        );

        if (isSelected) {
          newSelectedRows = localSelectedRows.filter(
            (r) => r[rowKey as string] !== row[rowKey as string]
          );
        } else {
          newSelectedRows = [...localSelectedRows, row];
        }

        setLocalSelectedRows(newSelectedRows);
        if (onRowSelect) {
          onRowSelect(newSelectedRows);
        }
      },
      [localSelectedRows, rowKey, onRowSelect]
    );

    /**
     * Handle select all
     */
    const handleSelectAll = useCallback(() => {
      if (localSelectedRows.length === data.length) {
        setLocalSelectedRows([]);
        if (onRowSelect) {
          onRowSelect([]);
        }
      } else {
        setLocalSelectedRows(data);
        if (onRowSelect) {
          onRowSelect(data);
        }
      }
    }, [data, localSelectedRows, onRowSelect]);

    /**
     * Check if row is selected
     */
    const isRowSelected = useCallback(
      (row: any) => {
        return localSelectedRows.some(
          (r) => r[rowKey as string] === row[rowKey as string]
        );
      },
      [localSelectedRows, rowKey]
    );

    /**
     * Get sort icon for column
     */
    const getSortIcon = (column: DataTableColumn<any>) => {
      if (!column.sortable) return null;
      if (localSortBy !== column.key) {
        return <span className="text-gray-400 ml-1">⇅</span>;
      }
      return (
        <span className="text-dental-700 ml-1">
          {localSortOrder === 'asc' ? '↑' : '↓'}
        </span>
      );
    };

    // Render loading state
    if (loading) {
      return (
        <div className={`w-full p-8 text-center ${className}`}>
          <div className="inline-block">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-dental-700"></div>
          </div>
          <p className="mt-4 text-gray-600">{loadingMessage}</p>
        </div>
      );
    }

    // Render empty state
    if (empty || data.length === 0) {
      return (
        <div className={`w-full p-8 text-center ${className}`}>
          <p className="text-gray-500">{emptyMessage}</p>
        </div>
      );
    }

    const paddingClass = compact ? 'px-3 py-2' : 'px-4 py-3';
    const rowHoverClass = hover ? 'hover:bg-gray-50' : '';
    const stripedClass = striped ? 'odd:bg-white even:bg-gray-50' : 'bg-white';

    return (
      <div className={`w-full overflow-x-auto ${className}`}>
        <table
          ref={ref}
          className="w-full border-collapse border border-gray-200 rounded-lg overflow-hidden"
        >
          {/* Table Header */}
          <thead className={`bg-gray-100 border-b border-gray-200 ${headerClassName}`}>
            <tr>
              {/* Checkbox column for row selection */}
              {selectable && (
                <th className={`${paddingClass} text-left`}>
                  <input
                    type="checkbox"
                    checked={localSelectedRows.length === data.length && data.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 cursor-pointer"
                    aria-label="Select all rows"
                  />
                </th>
              )}

              {/* Column headers */}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={`${paddingClass} text-left font-semibold text-gray-700 ${
                    column.sortable ? 'cursor-pointer select-none hover:bg-gray-200' : ''
                  }`}
                  onClick={() => handleSort(column)}
                  style={{ width: column.width }}
                >
                  <div className="flex items-center">
                    {column.label}
                    {getSortIcon(column)}
                  </div>
                </th>
              ))}

              {/* Actions column header */}
              {rowActions.length > 0 && (
                <th className={`${paddingClass} text-left font-semibold text-gray-700`}>
                  Actions
                </th>
              )}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {data.map((row, rowIndex) => (
              <tr
                key={String(row[rowKey as string]) || rowIndex}
                className={`border-b border-gray-200 ${stripedClass} ${rowHoverClass} transition-colors ${rowClassName}`}
              >
                {/* Checkbox column for row selection */}
                {selectable && (
                  <td className={`${paddingClass}`}>
                    <input
                      type="checkbox"
                      checked={isRowSelected(row)}
                      onChange={() => handleRowSelect(row)}
                      className="w-4 h-4 cursor-pointer"
                      aria-label={`Select row ${rowIndex + 1}`}
                    />
                  </td>
                )}

                {/* Data cells */}
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={`${paddingClass} text-gray-900 ${cellClassName}`}
                    style={{ width: column.width }}
                  >
                    {column.render
                      ? column.render(row[column.key], row)
                      : String(row[column.key] ?? '-')}
                  </td>
                ))}

                {/* Actions cell */}
                {rowActions.length > 0 && (
                  <td className={`${paddingClass}`}>
                    <div className="flex gap-2">
                      {rowActions.map((action, actionIndex) => (
                        <Button
                          key={actionIndex}
                          variant={action.variant || 'outline'}
                          size="sm"
                          onClick={() => action.onClick(row)}
                          className={action.className}
                          title={action.label}
                        >
                          {action.icon || action.label}
                        </Button>
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
);

DataTableComponent.displayName = 'DataTable';

export const DataTable = DataTableComponent as <T,>(
  props: DataTableProps<T> & { ref?: React.ForwardedRef<HTMLTableElement> }
) => JSX.Element;

export default DataTable;
