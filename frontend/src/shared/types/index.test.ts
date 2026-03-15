/**
 * Tests for shared types and interfaces
 * Verifies that all types are properly defined and can be used correctly
 */

import {
  User,
  Clinic,
  Client,
  JobOrder,
  Payment,
  DashboardStats,
  Invitation,
  LoginCredentials,
  ApiResponse,
  PaginatedResponse,
  FormState,
  Notification,
} from './index';
import { USER_ROLES, USER_STATUSES, JOB_ORDER_STATUSES, PAYMENT_STATUSES, INVITATION_STATUSES } from '../utils/constants';

describe('Shared Types', () => {
  describe('User Type', () => {
    it('should create a valid User object', () => {
      const user: User = {
        userID: 1,
        username: 'johndoe',
        email: 'john@example.com',
        fullName: 'John Doe',
        role: USER_ROLES.ADMIN,
        status: USER_STATUSES.ACTIVE,
        phone: '555-1234',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(user.userID).toBe(1);
      expect(user.username).toBe('johndoe');
      expect(user.email).toBe('john@example.com');
      expect(user.role).toBe(USER_ROLES.ADMIN);
      expect(user.status).toBe(USER_STATUSES.ACTIVE);
    });

    it('should allow optional User properties', () => {
      const user: User = {
        userID: 2,
        username: 'janedoe',
        email: 'jane@example.com',
        fullName: 'Jane Doe',
        role: USER_ROLES.STAFF,
        status: USER_STATUSES.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(user.profileImage).toBeUndefined();
      expect(user.phone).toBeUndefined();
    });
  });

  describe('Clinic Type', () => {
    it('should create a valid Clinic object', () => {
      const clinic: Clinic = {
        clinicID: 1,
        clinicName: 'Smile Dental Clinic',
        address: '123 Main St',
        phone: '555-5678',
        email: 'clinic@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(clinic.clinicID).toBe(1);
      expect(clinic.clinicName).toBe('Smile Dental Clinic');
      expect(clinic.address).toBe('123 Main St');
    });

    it('should allow optional Clinic properties', () => {
      const clinic: Clinic = {
        clinicID: 2,
        clinicName: 'Bright Smile',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(clinic.address).toBeUndefined();
      expect(clinic.phone).toBeUndefined();
    });
  });

  describe('Client Type', () => {
    it('should create a valid Client object', () => {
      const client: Client = {
        clientID: 1,
        clinicID: 1,
        clientName: 'ABC Dental Lab',
        address: '456 Oak Ave',
        phone: '555-9999',
        email: 'client@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(client.clientID).toBe(1);
      expect(client.clinicID).toBe(1);
      expect(client.clientName).toBe('ABC Dental Lab');
    });
  });

  describe('JobOrder Type', () => {
    it('should create a valid JobOrder object', () => {
      const jobOrder: JobOrder = {
        jobOrderID: 1,
        clientID: 1,
        patientName: 'John Smith',
        dateAdded: new Date(),
        jobOrderStatus: JOB_ORDER_STATUSES.NEW,
        jobOrderDescription: 'Crown replacement',
        jobOrderQuantity: 1,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(jobOrder.jobOrderID).toBe(1);
      expect(jobOrder.patientName).toBe('John Smith');
      expect(jobOrder.jobOrderStatus).toBe(JOB_ORDER_STATUSES.NEW);
    });

    it('should allow optional JobOrder properties', () => {
      const jobOrder: JobOrder = {
        jobOrderID: 2,
        clientID: 1,
        patientName: 'Jane Smith',
        dateAdded: new Date(),
        jobOrderStatus: JOB_ORDER_STATUSES.IN_PROGRESS,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(jobOrder.caseID).toBeUndefined();
      expect(jobOrder.technicianID).toBeUndefined();
      expect(jobOrder.completionDate).toBeUndefined();
    });
  });

  describe('Payment Type', () => {
    it('should create a valid Payment object', () => {
      const payment: Payment = {
        paymentID: 1,
        jobOrderID: 1,
        amount: 500,
        status: PAYMENT_STATUSES.COMPLETED,
        paymentDate: new Date(),
        paymentMethod: 'card',
        transactionID: 'TXN123456',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(payment.paymentID).toBe(1);
      expect(payment.amount).toBe(500);
      expect(payment.status).toBe(PAYMENT_STATUSES.COMPLETED);
    });

    it('should allow optional Payment properties', () => {
      const payment: Payment = {
        paymentID: 2,
        jobOrderID: 2,
        amount: 300,
        status: PAYMENT_STATUSES.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(payment.paymentDate).toBeUndefined();
      expect(payment.paymentMethod).toBeUndefined();
    });
  });

  describe('DashboardStats Type', () => {
    it('should create a valid DashboardStats object', () => {
      const stats: DashboardStats = {
        totalJobOrders: 100,
        jobOrdersByStatus: [
          { status: JOB_ORDER_STATUSES.NEW, count: 20 },
          { status: JOB_ORDER_STATUSES.IN_PROGRESS, count: 50 },
          { status: JOB_ORDER_STATUSES.COMPLETED, count: 30 },
        ],
        completionRate: 75,
        dateRange: {
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-01-31'),
        },
        totalRevenue: 15000,
      };

      expect(stats.totalJobOrders).toBe(100);
      expect(stats.completionRate).toBe(75);
      expect(stats.jobOrdersByStatus).toHaveLength(3);
    });
  });

  describe('Invitation Type', () => {
    it('should create a valid Invitation object', () => {
      const invitation: Invitation = {
        invitationID: 1,
        email: 'newuser@example.com',
        invitationCode: 'INV123456',
        status: INVITATION_STATUSES.PENDING,
        role: USER_ROLES.STAFF,
        invitedByUserID: 1,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(invitation.invitationID).toBe(1);
      expect(invitation.email).toBe('newuser@example.com');
      expect(invitation.status).toBe(INVITATION_STATUSES.PENDING);
    });
  });

  describe('Authentication Types', () => {
    it('should create valid LoginCredentials', () => {
      const credentials: LoginCredentials = {
        email: 'user@example.com',
        password: 'password123',
      };

      expect(credentials.email).toBe('user@example.com');
      expect(credentials.password).toBe('password123');
    });
  });

  describe('API Response Types', () => {
    it('should create a valid ApiResponse', () => {
      const response: ApiResponse<User> = {
        success: true,
        data: {
          userID: 1,
          username: 'johndoe',
          email: 'john@example.com',
          fullName: 'John Doe',
          role: USER_ROLES.ADMIN,
          status: USER_STATUSES.ACTIVE,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      expect(response.success).toBe(true);
      expect(response.data?.userID).toBe(1);
    });

    it('should create a valid PaginatedResponse', () => {
      const response: PaginatedResponse<Clinic> = {
        data: [
          {
            clinicID: 1,
            clinicName: 'Clinic 1',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };

      expect(response.data).toHaveLength(1);
      expect(response.pagination.total).toBe(1);
    });
  });

  describe('Form State Type', () => {
    it('should create a valid FormState', () => {
      const formState: FormState = {
        isSubmitting: false,
        isValid: true,
        errors: [],
        touched: {},
      };

      expect(formState.isSubmitting).toBe(false);
      expect(formState.isValid).toBe(true);
      expect(formState.errors).toHaveLength(0);
    });

    it('should handle form errors', () => {
      const formState: FormState = {
        isSubmitting: false,
        isValid: false,
        errors: [
          { field: 'email', message: 'Invalid email' },
          { field: 'password', message: 'Password too short' },
        ],
        touched: { email: true, password: true },
      };

      expect(formState.errors).toHaveLength(2);
      expect(formState.touched.email).toBe(true);
    });
  });

  describe('Notification Type', () => {
    it('should create a valid Notification', () => {
      const notification: Notification = {
        id: 'notif-1',
        type: 'success',
        message: 'Operation completed successfully',
        duration: 3000,
      };

      expect(notification.id).toBe('notif-1');
      expect(notification.type).toBe('success');
      expect(notification.message).toBe('Operation completed successfully');
    });

    it('should support notification with action', () => {
      const notification: Notification = {
        id: 'notif-2',
        type: 'error',
        message: 'An error occurred',
        action: {
          label: 'Retry',
          onClick: () => {
            // retry logic
          },
        },
      };

      expect(notification.action?.label).toBe('Retry');
      expect(typeof notification.action?.onClick).toBe('function');
    });
  });

  describe('Type Compatibility', () => {
    it('should allow creating payload objects from interface types', () => {
      const user: User = {
        userID: 1,
        username: 'johndoe',
        email: 'john@example.com',
        fullName: 'John Doe',
        role: USER_ROLES.ADMIN,
        status: USER_STATUSES.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Verify all required fields are present
      expect(user.userID).toBeDefined();
      expect(user.username).toBeDefined();
      expect(user.email).toBeDefined();
      expect(user.fullName).toBeDefined();
      expect(user.role).toBeDefined();
      expect(user.status).toBeDefined();
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });
  });
});
