import { Router } from 'express';
import { ApiResponse } from '../utils/ApiResponse.js';
import { isGeminiConfigured } from '../config/gemini.js';

const router = Router();

router.get('/', (req, res) => {
  return ApiResponse.success(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    features: {
      aiGeneration: isGeminiConfigured()
    }
  });
});

export default router;
