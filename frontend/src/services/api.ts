/**
 * DEPRECATED: This file is no longer used
 * 
 * All API functionality has been modularized into service modules.
 * Please import from the new services module instead:
 * 
 * Old way (DEPRECATED):
 * import { getClients, createClient } from '../services/api';
 * 
 * New way (CORRECT):
 * import { clientService } from '../services';
 * 
 * Available services:
 * - authService: Authentication operations
 * - clientService: Client CRUD operations
 * - clinicService: Clinic CRUD operations
 * - jobOrderService: Job order CRUD operations
 * - statsService: Dashboard statistics
 * - searchService: Global search functionality
 * 
 * For more information, see: MODULARIZATION_GUIDE.md
 */

export const DEPRECATED = true;
