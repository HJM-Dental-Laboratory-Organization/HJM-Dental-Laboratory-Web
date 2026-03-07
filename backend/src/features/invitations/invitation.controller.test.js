const InvitationController = require('./invitation.controller');
const InvitationService = require('./invitation.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');

// Mock dependencies
jest.mock('./invitation.service');
jest.mock('../../shared/utils/response');
jest.mock('../../shared/utils/logger');

describe('InvitationController', () => {
  let controller;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    controller = new InvitationController();
    mockReq = {
      body: {},
      query: {},
      params: {},
      user: { userID: 1, role: 'admin' }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    jest.clearAllMocks();
  });

  describe('createInvitation', () => {
    it('should create invitation successfully', async () => {
      const mockInvitation = {
        invitationID: 1,
        email: 'test@example.com',
        token: 'ABC123DEF456',
        status: 'pending'
      };

      mockReq.body = { email: 'test@example.com' };
      InvitationService.prototype.createInvitation.mockResolvedValue(mockInvitation);

      await controller.createInvitation(mockReq, mockRes);

      expect(InvitationService.prototype.createInvitation).toHaveBeenCalledWith('test@example.com');
      expect(sendSuccess).toHaveBeenCalledWith(mockRes, mockInvitation, 201);
    });

    it('should handle errors', async () => {
      const error = new Error('Database error');
      mockReq.body = { email: 'test@example.com' };
      InvitationService.prototype.createInvitation.mockRejectedValue(error);

      await controller.createInvitation(mockReq, mockRes);

      expect(sendError).toHaveBeenCalledWith(mockRes, error, mockReq);
    });
  });

  describe('getInvitations', () => {
    it('should get all invitations', async () => {
      const mockInvitations = [
        { invitationID: 1, email: 'test1@example.com', status: 'pending' },
        { invitationID: 2, email: 'test2@example.com', status: 'accepted' }
      ];

      InvitationService.prototype.getInvitations.mockResolvedValue(mockInvitations);

      await controller.getInvitations(mockReq, mockRes);

      expect(InvitationService.prototype.getInvitations).toHaveBeenCalledWith(undefined);
      expect(sendSuccess).toHaveBeenCalledWith(mockRes, mockInvitations, 200);
    });

    it('should filter by status', async () => {
      const mockInvitations = [
        { invitationID: 1, email: 'test1@example.com', status: 'pending' }
      ];

      mockReq.query = { status: 'pending' };
      InvitationService.prototype.getInvitations.mockResolvedValue(mockInvitations);

      await controller.getInvitations(mockReq, mockRes);

      expect(InvitationService.prototype.getInvitations).toHaveBeenCalledWith('pending');
      expect(sendSuccess).toHaveBeenCalledWith(mockRes, mockInvitations, 200);
    });
  });

  describe('getInvitationById', () => {
    it('should get invitation by ID', async () => {
      const mockInvitation = {
        invitationID: 1,
        email: 'test@example.com',
        status: 'pending'
      };

      mockReq.params = { id: '1' };
      InvitationService.prototype.getInvitationById.mockResolvedValue(mockInvitation);

      await controller.getInvitationById(mockReq, mockRes);

      expect(InvitationService.prototype.getInvitationById).toHaveBeenCalledWith(1);
      expect(sendSuccess).toHaveBeenCalledWith(mockRes, mockInvitation, 200);
    });
  });

  describe('deleteInvitation', () => {
    it('should delete invitation successfully', async () => {
      mockReq.params = { id: '1' };
      InvitationService.prototype.deleteInvitation.mockResolvedValue(true);

      await controller.deleteInvitation(mockReq, mockRes);

      expect(InvitationService.prototype.deleteInvitation).toHaveBeenCalledWith(1);
      expect(sendSuccess).toHaveBeenCalledWith(
        mockRes,
        { message: 'Invitation deleted successfully' },
        200
      );
    });
  });

  describe('validateInvitation', () => {
    it('should validate invitation successfully', async () => {
      const mockResult = {
        valid: true,
        invitation: {
          invitationID: 1,
          email: 'test@example.com',
          token: 'ABC123DEF456'
        }
      };

      mockReq.body = { code: 'ABC123DEF456' };
      InvitationService.prototype.validateInvitation.mockResolvedValue(mockResult);

      await controller.validateInvitation(mockReq, mockRes);

      expect(InvitationService.prototype.validateInvitation).toHaveBeenCalledWith('ABC123DEF456');
      expect(sendSuccess).toHaveBeenCalledWith(mockRes, mockResult, 200);
    });
  });
});
