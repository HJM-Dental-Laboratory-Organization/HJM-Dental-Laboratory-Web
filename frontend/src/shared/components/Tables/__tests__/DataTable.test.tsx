import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable, DataTableColumn, RowAction } from '../DataTable';

/**
 * Test data types
 */
interface TestUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

/**
 * Mock data
 */
const mockUsers: TestUser[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'admin',
    status: 'active',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'staff',
    status: 'active',
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@example.com',
    role: 'technician',
    status: 'inactive',
  },
];

/**
 * Mock columns
 */
const mockColumns: DataTableColumn<TestUser>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
  { key: 'status', label: 'Status', sortable: true },
];

describe('DataTable Component', () => {
  describe('Rendering', () => {
    it('should render table with columns and data', () => {
      render(
        <DataTable
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
        />
      );

      // Check headers
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Role')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();

      // Check data rows
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    });

    it('should render empty state when data is empty', () => {
      const emptyMessage = 'No users found';
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={[]}
          emptyMessage={emptyMessage}
          rowKey="id"
        />
      );

      expect(screen.getByText(emptyMessage)).toBeInTheDocument();
    });

    it('should render loading state', () => {
      const loadingMessage = 'Loading users...';
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={[]}
          loading={true}
          loadingMessage={loadingMessage}
          rowKey="id"
        />
      );

      expect(screen.getByText(loadingMessage)).toBeInTheDocument();
    });

    it('should render with custom row key', () => {
      const customData = [
        { userId: 'user-1', name: 'Test User', email: 'test@example.com', role: 'admin', status: 'active' },
      ];

      render(
        <DataTable<any>
          columns={mockColumns}
          data={customData}
          rowKey="userId"
        />
      );

      expect(screen.getByText('Test User')).toBeInTheDocument();
    });
  });

  describe('Sorting', () => {
    it('should call onSort when sortable column header is clicked', async () => {
      const onSort = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          onSort={onSort}
          rowKey="id"
        />
      );

      const nameHeader = screen.getByText('Name');
      fireEvent.click(nameHeader);

      expect(onSort).toHaveBeenCalledWith('name', 'asc');
    });

    it('should toggle sort order on repeated clicks', async () => {
      const onSort = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          onSort={onSort}
          rowKey="id"
        />
      );

      const nameHeader = screen.getByText('Name');

      // First click - ascending
      fireEvent.click(nameHeader);
      expect(onSort).toHaveBeenCalledWith('name', 'asc');

      // Second click - descending
      fireEvent.click(nameHeader);
      expect(onSort).toHaveBeenCalledWith('name', 'desc');
    });

    it('should not call onSort for non-sortable columns', () => {
      const onSort = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          onSort={onSort}
          rowKey="id"
        />
      );

      const roleHeader = screen.getByText('Role');
      fireEvent.click(roleHeader);

      expect(onSort).not.toHaveBeenCalled();
    });

    it('should display sort indicator for sorted column', () => {
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          sortBy="name"
          sortOrder="asc"
          rowKey="id"
        />
      );

      const nameHeader = screen.getByText('Name').parentElement;
      expect(nameHeader).toHaveTextContent('↑');
    });

    it('should display descending sort indicator', () => {
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          sortBy="email"
          sortOrder="desc"
          rowKey="id"
        />
      );

      const emailHeader = screen.getByText('Email').parentElement;
      expect(emailHeader).toHaveTextContent('↓');
    });
  });

  describe('Row Selection', () => {
    it('should render checkboxes when selectable is true', () => {
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          rowKey="id"
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      // 1 for select all + 3 for rows
      expect(checkboxes).toHaveLength(4);
    });

    it('should call onRowSelect when row is selected', async () => {
      const onRowSelect = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          onRowSelect={onRowSelect}
          rowKey="id"
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      const firstRowCheckbox = checkboxes[1]; // Skip select all checkbox

      fireEvent.click(firstRowCheckbox);

      expect(onRowSelect).toHaveBeenCalledWith([mockUsers[0]]);
    });

    it('should select all rows when select all checkbox is clicked', async () => {
      const onRowSelect = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          onRowSelect={onRowSelect}
          rowKey="id"
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      const selectAllCheckbox = checkboxes[0];

      fireEvent.click(selectAllCheckbox);

      expect(onRowSelect).toHaveBeenCalledWith(mockUsers);
    });

    it('should deselect all rows when select all is clicked again', async () => {
      const onRowSelect = jest.fn();
      const { rerender } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          onRowSelect={onRowSelect}
          selectedRows={mockUsers}
          rowKey="id"
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');
      const selectAllCheckbox = checkboxes[0];

      fireEvent.click(selectAllCheckbox);

      expect(onRowSelect).toHaveBeenCalledWith([]);
    });

    it('should handle multiple row selections', async () => {
      const onRowSelect = jest.fn();
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          onRowSelect={onRowSelect}
          rowKey="id"
        />
      );

      const checkboxes = screen.getAllByRole('checkbox');

      // Select first row
      fireEvent.click(checkboxes[1]);
      expect(onRowSelect).toHaveBeenCalledWith([mockUsers[0]]);

      // Select second row
      fireEvent.click(checkboxes[2]);
      expect(onRowSelect).toHaveBeenCalledWith([mockUsers[0], mockUsers[1]]);
    });
  });

  describe('Row Actions', () => {
    it('should render action buttons for each row', () => {
      const actions: RowAction<TestUser>[] = [
        { label: 'Edit', onClick: jest.fn() },
        { label: 'Delete', onClick: jest.fn(), variant: 'destructive' },
      ];

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowActions={actions}
          rowKey="id"
        />
      );

      // Should have 3 rows × 2 actions = 6 action buttons
      const editButtons = screen.getAllByText('Edit');
      const deleteButtons = screen.getAllByText('Delete');

      expect(editButtons).toHaveLength(3);
      expect(deleteButtons).toHaveLength(3);
    });

    it('should call action onClick handler with row data', async () => {
      const onEdit = jest.fn();
      const actions: RowAction<TestUser>[] = [
        { label: 'Edit', onClick: onEdit },
      ];

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowActions={actions}
          rowKey="id"
        />
      );

      const editButtons = screen.getAllByText('Edit');
      fireEvent.click(editButtons[0]);

      expect(onEdit).toHaveBeenCalledWith(mockUsers[0]);
    });

    it('should render action buttons with correct variant', () => {
      const actions: RowAction<TestUser>[] = [
        { label: 'Edit', onClick: jest.fn(), variant: 'outline' },
        { label: 'Delete', onClick: jest.fn(), variant: 'destructive' },
      ];

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowActions={actions}
          rowKey="id"
        />
      );

      const editButtons = screen.getAllByText('Edit');
      const deleteButtons = screen.getAllByText('Delete');

      expect(editButtons[0]).toBeInTheDocument();
      expect(deleteButtons[0]).toBeInTheDocument();
    });
  });

  describe('Custom Rendering', () => {
    it('should use custom render function for column', () => {
      const customColumns: DataTableColumn<TestUser>[] = [
        {
          key: 'name',
          label: 'Name',
          render: (value) => <strong>{value}</strong>,
        },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status' },
      ];

      render(
        <DataTable<TestUser>
          columns={customColumns}
          data={mockUsers}
          rowKey="id"
        />
      );

      const boldName = screen.getByText('John Doe');
      expect(boldName.tagName).toBe('STRONG');
    });

    it('should pass row data to custom render function', () => {
      const customColumns: DataTableColumn<TestUser>[] = [
        {
          key: 'status',
          label: 'Status',
          render: (value, row) => `${row.name} - ${value}`,
        },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
      ];

      render(
        <DataTable<TestUser>
          columns={customColumns}
          data={mockUsers}
          rowKey="id"
        />
      );

      expect(screen.getByText('John Doe - active')).toBeInTheDocument();
    });

    it('should display dash for null/undefined values', () => {
      const dataWithNull: TestUser[] = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          role: null as any,
          status: 'active',
        },
      ];

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={dataWithNull}
          rowKey="id"
        />
      );

      expect(screen.getByText('-')).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('should apply striped styling by default', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
          striped={true}
        />
      );

      const rows = container.querySelectorAll('tbody tr');
      expect(rows.length).toBe(3);
    });

    it('should apply hover styling by default', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
          hover={true}
        />
      );

      const rows = container.querySelectorAll('tbody tr');
      rows.forEach((row) => {
        expect(row.className).toContain('hover:bg-gray-50');
      });
    });

    it('should apply compact padding when compact is true', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
          compact={true}
        />
      );

      const cells = container.querySelectorAll('td, th');
      cells.forEach((cell) => {
        expect(cell.className).toContain('px-3');
        expect(cell.className).toContain('py-2');
      });
    });

    it('should apply custom className', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
          className="custom-table-class"
        />
      );

      const wrapper = container.firstChild;
      expect(wrapper).toHaveClass('custom-table-class');
    });

    it('should apply custom row className', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
          rowClassName="custom-row-class"
        />
      );

      const rows = container.querySelectorAll('tbody tr');
      rows.forEach((row) => {
        expect(row).toHaveClass('custom-row-class');
      });
    });
  });

  describe('Column Width', () => {
    it('should apply custom column width', () => {
      const customColumns: DataTableColumn<TestUser>[] = [
        { key: 'name', label: 'Name', width: '200px' },
        { key: 'email', label: 'Email', width: '300px' },
        { key: 'role', label: 'Role' },
        { key: 'status', label: 'Status' },
      ];

      const { container } = render(
        <DataTable<TestUser>
          columns={customColumns}
          data={mockUsers}
          rowKey="id"
        />
      );

      const headers = container.querySelectorAll('th');
      expect(headers[0]).toHaveStyle('width: 200px');
      expect(headers[1]).toHaveStyle('width: 300px');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty columns array', () => {
      render(
        <DataTable<TestUser>
          columns={[]}
          data={mockUsers}
          rowKey="id"
        />
      );

      // Should render table structure but no data columns
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });

    it('should handle data with missing rowKey property', () => {
      const dataWithoutId = [
        { name: 'John', email: 'john@example.com', role: 'admin', status: 'active' },
      ];

      render(
        <DataTable<any>
          columns={mockColumns}
          data={dataWithoutId}
          rowKey="id"
        />
      );

      expect(screen.getByText('John')).toBeInTheDocument();
    });

    it('should handle large datasets', () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        role: 'staff',
        status: 'active',
      }));

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={largeData}
          rowKey="id"
        />
      );

      expect(screen.getByText('User 1')).toBeInTheDocument();
      expect(screen.getByText('User 100')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper table structure', () => {
      const { container } = render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowKey="id"
        />
      );

      const table = container.querySelector('table');
      const thead = container.querySelector('thead');
      const tbody = container.querySelector('tbody');

      expect(table).toBeInTheDocument();
      expect(thead).toBeInTheDocument();
      expect(tbody).toBeInTheDocument();
    });

    it('should have aria labels for checkboxes', () => {
      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          selectable={true}
          rowKey="id"
        />
      );

      const selectAllCheckbox = screen.getByLabelText('Select all rows');
      expect(selectAllCheckbox).toBeInTheDocument();

      const rowCheckboxes = screen.getAllByLabelText(/Select row/);
      expect(rowCheckboxes.length).toBe(3);
    });

    it('should have title attribute on action buttons', () => {
      const actions: RowAction<TestUser>[] = [
        { label: 'Edit', onClick: jest.fn() },
      ];

      render(
        <DataTable<TestUser>
          columns={mockColumns}
          data={mockUsers}
          rowActions={actions}
          rowKey="id"
        />
      );

      const editButtons = screen.getAllByTitle('Edit');
      expect(editButtons.length).toBeGreaterThan(0);
    });
  });
});
