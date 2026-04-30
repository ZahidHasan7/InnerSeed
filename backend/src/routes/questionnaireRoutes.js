import { Router } from 'express';
import { getQuestions, submitQuestionnaire } from '@/controllers/questionnaireController';

const router = Router();

router.get('/questions', getQuestions);
router.post('/', submitQuestionnaire);

export default router;
