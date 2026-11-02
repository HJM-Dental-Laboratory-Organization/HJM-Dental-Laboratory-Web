# DataTable Component

A reusable, flexible table component with support for sorting, filtering, pagination, row selection, and row actions.

## Features

- **Sorting**: Click column headers to sort data (ascending/descending)
- **Row Selection**: Select individual rows or all rows with checkboxes
- **Row Actions**: Add custom action buttons for each row (edit, delete, view, etc.)
- **Custom Rendering**: Use custom render functions for columns
- **Loading State**: Display loading indicator while fetching data
- **Empty State**: Display custom message when no data is available
- **Responsive Design**: Adapts to different screen sizes
- **Accessibility**: Proper ARIA labels and semantic HTML
- **Styling**: Customizable with Tailwind CSS classes

## Basic Usage

```tsx
import { DataTable, DataTableColumn } from '@/shared/components'

interface User {
  id: number
  name: string
  email: string
  role: string
}

const users: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'staff' },
]

const columns: DataTableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
]

export function UsersTable() {
  return <DataTable columns={columns} data={users} rowKey="id" />
}
```

## With Sorting

```tsx
const [sortBy, setSortBy] = useState<keyof User>('name')
const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

const handleSort = (column: keyof User, order: 'asc' | 'desc') => {
  setSortBy(column)
  setSortOrder(order)
}

;<DataTable
  columns={columns}
  data={users}
  rowKey="id"
  sortBy={sortBy}
  sortOrder={sortOrder}
  onSort={handleSort}
/>
```

## With Row Selection

```tsx
const [selectedRows, setSelectedRows] = useState<User[]>([])

const handleRowSelect = (rows: User[]) => {
  setSelectedRows(rows)
}

;<DataTable
  columns={columns}
  data={users}
  rowKey="id"
  selectable={true}
  selectedRows={selectedRows}
  onRowSelect={handleRowSelect}
/>
```

## With Row Actions

```tsx
import { RowAction } from '@/shared/components'

const actions: RowAction<User>[] = [
  {
    label: 'Edit',
    onClick: (user) => handleEdit(user),
    variant: 'outline',
  },
  {
    label: 'Delete',
    onClick: (user) => handleDelete(user),
    variant: 'destructive',
  },
]

;<DataTable columns={columns} data={users} rowKey="id" rowActions={actions} />
```

## With Custom Column Rendering

```tsx
const customColumns: DataTableColumn<User>[] = [
  {
    key: 'name',
    label: 'Name',
    render: (value) => <strong>{value}</strong>,
  },
  {
    key: 'role',
    label: 'Role',
    render: (value) => <span className={`badge badge-${value}`}>{value.toUpperCase()}</span>,
  },
  { key: 'email', label: 'Email' },
]

;<DataTable columns={customColumns} data={users} rowKey="id" />
```

## With Loading and Empty States

```tsx
<DataTable
  columns={columns}
  data={users}
  rowKey="id"
  loading={isLoading}
  loadingMessage="Loading users..."
  empty={users.length === 0}
  emptyMessage="No users found"
/>
```

## Props

### DataTableProps<T>

| Prop              | Type                                                    | Default               | Description                       |
| ----------------- | ------------------------------------------------------- | --------------------- | --------------------------------- |
| `columns`         | `DataTableColumn<T>[]`                                  | Required              | Column definitions                |
| `data`            | `T[]`                                                   | Required              | Table data                        |
| `rowKey`          | `keyof T`                                               | `'id'`                | Property to use as unique row key |
| `loading`         | `boolean`                                               | `false`               | Show loading state                |
| `empty`           | `boolean`                                               | `false`               | Show empty state                  |
| `emptyMessage`    | `string`                                                | `'No data available'` | Empty state message               |
| `loadingMessage`  | `string`                                                | `'Loading...'`        | Loading state message             |
| `sortBy`          | `keyof T`                                               | -                     | Current sort column               |
| `sortOrder`       | `'asc' \| 'desc'`                                       | `'asc'`               | Current sort order                |
| `onSort`          | `(sortBy: keyof T, sortOrder: 'asc' \| 'desc') => void` | -                     | Sort handler                      |
| `filters`         | `Record<string, any>`                                   | `{}`                  | Active filters                    |
| `onFilter`        | `(filters: Record<string, any>) => void`                | -                     | Filter handler                    |
| `rowActions`      | `RowAction<T>[]`                                        | `[]`                  | Row action buttons                |
| `selectable`      | `boolean`                                               | `false`               | Enable row selection              |
| `selectedRows`    | `T[]`                                                   | `[]`                  | Selected rows                     |
| `onRowSelect`     | `(rows: T[]) => void`                                   | -                     | Row selection handler             |
| `striped`         | `boolean`                                               | `true`                | Alternate row colors              |
| `hover`           | `boolean`                                               | `true`                | Highlight row on hover            |
| `compact`         | `boolean`                                               | `false`               | Reduce padding                    |
| `className`       | `string`                                                | `''`                  | Wrapper class                     |
| `headerClassName` | `string`                                                | `''`                  | Header class                      |
| `rowClassName`    | `string`                                                | `''`                  | Row class                         |
| `cellClassName`   | `string`                                                | `''`                  | Cell class                        |

### DataTableColumn<T>

| Property     | Type                                      | Description                      |
| ------------ | ----------------------------------------- | -------------------------------- |
| `key`        | `keyof T`                                 | Column data key                  |
| `label`      | `string`                                  | Column header label              |
| `sortable`   | `boolean`                                 | Enable sorting for this column   |
| `filterable` | `boolean`                                 | Enable filtering for this column |
| `render`     | `(value: any, row: T) => React.ReactNode` | Custom render function           |
| `width`      | `string`                                  | Column width (CSS)               |

### RowAction<T>

| Property    | Type               | Description    |
| ----------- | ------------------ | -------------- |
| `label`     | `string`           | Button label   |
| `icon`      | `React.ReactNode`  | Optional icon  |
| `onClick`   | `(row: T) => void` | Click handler  |
| `variant`   | `ButtonVariant`    | Button variant |
| `className` | `string`           | Custom class   |

## Styling

The component uses Tailwind CSS for styling. You can customize the appearance using the provided props:

```tsx
<DataTable
  columns={columns}
  data={users}
  rowKey="id"
  className="shadow-lg rounded-lg"
  headerClassName="bg-blue-600 text-white"
  rowClassName="border-b border-gray-200"
  cellClassName="text-sm"
  striped={true}
  hover={true}
  compact={false}
/>
```

## Accessibility

The component includes:

- Proper semantic HTML (`<table>`, `<thead>`, `<tbody>`)
- ARIA labels for checkboxes
- Title attributes on action buttons
- Keyboard navigation support
- Screen reader friendly

## Integration with Pagination

The DataTable component works well with the `usePagination` hook:

```tsx
import { usePagination } from '@/shared/hooks'

export function PaginatedUsersTable() {
  const { page, limit, total, totalPages, goToPage, nextPage, prevPage } = usePagination({
    initialPage: 1,
    initialLimit: 10,
    initialTotal: users.length,
  })

  const paginatedData = users.slice((page - 1) * limit, page * limit)

  return (
    <>
      <DataTable columns={columns} data={paginatedData} rowKey="id" />
      {/* Pagination controls */}
    </>
  )
}
```

## Testing

The component includes comprehensive unit tests covering:

- Rendering with columns and data
- Sorting functionality
- Row selection
- Row actions
- Custom rendering
- Loading and empty states
- Styling options
- Accessibility features

Run tests with:

```bash
npm test -- DataTable.test.tsx --no-watch
```
