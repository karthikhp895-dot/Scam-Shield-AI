import { Router } from 'express';
import { analyzeContent } from '../controllers/analysisController.js';
import { analyzeValidation } from '../middleware/analysisValidator.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/', protect, analyzeValidation, validateRequest, analyzeContent);

export default router;
