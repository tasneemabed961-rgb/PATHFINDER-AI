import express from 'express';
import * as employerController from '../controllers/employerController.js';
import { protect as verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin as adminMiddleware } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public / Student routes
router.get('/active', verifyToken, employerController.getActiveListings);
router.post('/listings/:id/apply', verifyToken, employerController.applyToListing);

// Employer routes
router.post('/listings', verifyToken, employerController.createListing);
router.get('/my-listings', verifyToken, employerController.getMyListings);
router.put('/listings/:id/renew', verifyToken, employerController.renewListing);
router.put('/listings/:id/close', verifyToken, employerController.closeAndRateListing);
router.get('/listings/:id/applicants', verifyToken, employerController.getApplicants);
router.put('/applications/:applicationId/status', verifyToken, employerController.updateApplicationStatus);

// Admin routes
router.get('/admin/listings', verifyToken, adminMiddleware, employerController.adminGetAllListings);
router.put('/admin/listings/:id/status', verifyToken, adminMiddleware, employerController.adminUpdateListingStatus);

export default router;