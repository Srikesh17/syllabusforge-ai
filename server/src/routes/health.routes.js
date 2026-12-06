import { Router } from 'express';
import { ApiResponse } from '../utils/ApiResponse.js';
import { isGeminiConfigured } from '../config/gemini.js';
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
      assessmentExportEnabled: env.ASSESSMENT_EXPORT_ENABLED
    }
  });
});

export default router;
