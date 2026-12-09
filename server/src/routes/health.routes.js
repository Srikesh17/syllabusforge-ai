import { Router } from 'express';
import { ApiResponse } from '../utils/ApiResponse.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { isN8nConfigured, automationConfig } from '../config/automation.js';
import { getPool } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/', (req, res) => {
  const aiConfigured = isGeminiConfigured();
  return ApiResponse.success(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    features: {
      aiGeneration: aiConfigured,
      aiAuditing: aiConfigured,
      autoAuditEnabled: env.AUTO_AUDIT_ENABLED,
      humanReviewEnabled: env.HUMAN_REVIEW_ENABLED,
      assessmentExportEnabled: env.ASSESSMENT_EXPORT_ENABLED,
      analyticsEnabled: env.ANALYTICS_ENABLED,
      aiEvaluationEnabled: env.AI_EVALUATION_ENABLED,
      automationEnabled: automationConfig.enabled,
      n8nConfigured: isN8nConfigured(),
      weeklyReportsEnabled: automationConfig.weeklyReportsEnabled
    }
  });
});

router.get('/live', (req, res) => {
  return ApiResponse.success(res, {
    status: 'alive',
    timestamp: new Date().toISOString()
  });
});

router.get('/ready', async (req, res) => {
  try {
    const pool = getPool();
    if (pool) {
      await pool.query('SELECT 1 AS ok;');
    }
    return ApiResponse.success(res, {
      status: 'ready',
      database: pool ? 'connected' : 'uninitialized',
      timestamp: new Date().toISOString()
    });
  } catch {
    return ApiResponse.error(res, 503, 'DEPENDENCY_UNAVAILABLE', 'Database readiness check failed.');
  }
});

export default router;
