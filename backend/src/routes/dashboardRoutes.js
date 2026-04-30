import { Router } from 'express';
import { getChildGrowthSummary, getChildAIInsight } from '@/controllers/dashboardController';

const router = Router();

router.get('/:childId', getChildGrowthSummary);
router.get('/:childId/ai-insight', getChildAIInsight);

export default router;
