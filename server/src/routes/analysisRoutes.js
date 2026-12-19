import { Router } from 'express';
import {
  getHistory,
  getSingleAnalysis,
  markReportedScam,
  removeAnalysis,
} from '../controllers/analysisController.js';
import {
  analysisIdValidation,
  listAnalysesValidation,
  reportAnalysisValidation,
} from '../middleware/analysisValidator.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', listAnalysesValidation, validateRequest, getHistory);
router.get('/:id', analysisIdValidation, validateRequest, getSingleAnalysis);
router.delete('/:id', analysisIdValidation, validateRequest, removeAnalysis);
router.patch('/:id/report', reportAnalysisValidation, validateRequest, markReportedScam);

export default router;
