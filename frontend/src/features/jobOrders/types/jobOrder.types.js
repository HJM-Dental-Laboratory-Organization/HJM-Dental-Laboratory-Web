/**
 * Job Order Types
 * Type definitions for job orders
 */

/**
 * @typedef {Object} JobOrder
 * @property {number} jobOrderID
 * @property {number} clientID
 * @property {number | null} caseID
 * @property {number | null} technicianID
 * @property {string | null} patientName
 * @property {string} dateAdded
 * @property {string | null} timeAdded
 * @property {'new' | 'in-progress' | 'completed' | 'cancelled' | 'accepted' | 'declined'} jobOrderStatus
 * @property {string | null} jobOrderDescription
 * @property {number} jobOrderQuantity
 * @property {string | null} dueDate
 * @property {string | null} completionDate
 * @property {string | null} note
 * @property {string | null} remarks
 * @property {string} createdAt
 * @property {string} updatedAt
 */

export {};
