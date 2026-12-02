export const BLOOM_LEVELS = {
  remember: {
    level: 'remember',
    label: 'Remember',
    description: 'Recall facts, definitions, syntax rules, and basic concepts.',
    compatibleTypes: ['mcq']
  },
  understand: {
    level: 'understand',
    label: 'Understand',
    description: 'Explain ideas, compare concepts, and interpret behavior.',
    compatibleTypes: ['mcq', 'debugging']
  },
  apply: {
    level: 'apply',
    label: 'Apply',
    description: 'Use learned concepts or techniques in practical scenarios.',
    compatibleTypes: ['mcq', 'debugging']
  },
  analyze: {
    level: 'analyze',
    label: 'Analyze',
    description: 'Identify relationships, trace execution, and diagnose root causes.',
    compatibleTypes: ['mcq', 'debugging']
  },
  evaluate: {
    level: 'evaluate',
    label: 'Evaluate',
    description: 'Compare trade-offs and justify technical or architectural decisions.',
    compatibleTypes: ['mcq', 'debugging']
  },
  create: {
    level: 'create',
    label: 'Create',
    description: 'Design or construct a working solution or fix a complex implementation.',
    compatibleTypes: ['debugging', 'mixed']
  }
};

export function isBloomCompatibleWithType(bloomLevel, questionType) {
  if (bloomLevel === 'create' && questionType === 'mcq') {
    return false;
  }
  return Boolean(BLOOM_LEVELS[bloomLevel]);
}
