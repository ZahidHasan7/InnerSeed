import { Router } from 'express';
import { getChildGrowthSummary } from '@/controllers/dashboardController';

const router = Router();

router.get('/:childId', getChildGrowthSummary);

export default router;
