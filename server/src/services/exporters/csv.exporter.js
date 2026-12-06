import { serializeCsvTable } from '../../utils/csvSanitizer.js';

export function exportAssessmentToCsv(projectedAssessment) {
  const isEducator = projectedAssessment.variant === 'educator';

  const baseHeaders = [
    'position',
    'marks',
    'question_type',
    'difficulty',
    'bloom_level',
    'topic',
    'question_text',
    'option_a',
    'option_b',
    'option_c',
    'option_d',
    'language',
    'buggy_code',
    'expected_behavior'
  ];

  const headers = isEducator
    ? [...baseHeaders, 'correct_option', 'bug_description', 'corrected_code', 'explanation']
    : baseHeaders;

  const rows = projectedAssessment.items.map((item) => {
    const options = item.questionType === 'mcq' ? item.questionData?.options || [] : [];
    const optMap = new Map(options.map((o) => [o.id, o.text]));

    const baseCells = [
      item.position,
      item.marks,
      item.questionType,
      item.difficulty,
      item.bloomLevel,
      item.topic,
      item.questionText,
      optMap.get('A') || '',
      optMap.get('B') || '',
      optMap.get('C') || '',
      optMap.get('D') || '',
      item.questionType === 'debugging' ? item.questionData?.language || '' : '',
      item.questionType === 'debugging' ? item.questionData?.buggyCode || '' : '',
      item.questionType === 'debugging' ? item.questionData?.expectedBehavior || '' : ''
    ];

    if (!isEducator) {
      return baseCells;
    }

    return [
      ...baseCells,
      item.questionType === 'mcq' ? item.questionData?.correctOptionId || '' : '',
      item.questionType === 'debugging' ? item.questionData?.bugDescription || '' : '',
      item.questionType === 'debugging' ? item.questionData?.correctedCode || '' : '',
      item.explanation || ''
    ];
  });

  const csvString = serializeCsvTable(headers, rows);
  return Buffer.from(csvString, 'utf8');
}
