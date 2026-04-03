import { Router } from 'express';
import { createObservation } from '@/controllers/observationController';

const router = Router();

router.post('/', createObservation);

export default router;
