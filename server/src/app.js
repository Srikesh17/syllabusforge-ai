import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import { requestLogger } from './middleware/requestLogger.middleware.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import documentRoutes from './routes/document.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import generationRoutes from './routes/generation.routes.js';
import questionRoutes from './routes/question.routes.js';
import auditRoutes from './routes/audit.routes.js';
import auditJobRoutes from './routes/auditJob.routes.js';
import regenerationRoutes from './routes/regeneration.routes.js';
import reviewRoutes from './routes/review.routes.js';
import reviewSessionRoutes from './routes/reviewSession.routes.js';
import assessmentRoutes from './routes/assessment.routes.js';
import assessmentVersionRoutes from './routes/assessmentVersion.routes.js';
import exportRoutes from './routes/export.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import benchmarkRoutes from './routes/benchmark.routes.js';
import evaluationRoutes from './routes/evaluation.routes.js';
import automationRoutes from './routes/automation.routes.js';
import automationRunRoutes from './routes/automationRun.routes.js';
import internalAutomationRoutes from './routes/internalAutomation.routes.js';
import reportRoutes from './routes/report.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import healthRoutes from './routes/health.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(requestLogger);
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use('/health', healthRoutes);
  app.use('/api/health', healthRoutes);

  app.use('/api', apiLimiter);

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/generations', generationRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/audits', auditRoutes);
  app.use('/api/audit-jobs', auditJobRoutes);
  app.use('/api/regenerations', regenerationRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/review-sessions', reviewSessionRoutes);
  app.use('/api/assessments', assessmentRoutes);
  app.use('/api/assessment-versions', assessmentVersionRoutes);
  app.use('/api/exports', exportRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/benchmarks', benchmarkRoutes);
  app.use('/api/evaluation', evaluationRoutes);
  app.use('/api/automations', automationRoutes);
  app.use('/api/automation-runs', automationRunRoutes);
  app.use('/api/internal', internalAutomationRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
