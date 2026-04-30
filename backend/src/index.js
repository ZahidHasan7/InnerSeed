import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'InnerSeed backend running' });
});

import observationRoutes from '@/routes/observationRoutes';
import dashboardRoutes from '@/routes/dashboardRoutes';
import questionnaireRoutes from '@/routes/questionnaireRoutes';

app.use('/observations', observationRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/questionnaire', questionnaireRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});