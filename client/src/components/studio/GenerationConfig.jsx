import React from 'react';
import { Sparkles, Info, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

const BLOOM_DESCRIPTIONS = {
  remember: 'Recall facts, definitions, and basic syntax.',
  understand: 'Explain ideas, compare concepts, and interpret behavior.',
  apply: 'Use learned concepts in practical scenarios.',
  analyze: 'Trace execution, identify relationships, and diagnose causes.',
  evaluate: 'Compare approaches and justify technical decisions.',
  create: 'Construct solutions or repair complex code implementations.'
};

export const GenerationConfig = ({
  config,
  onChange,
  onGenerate,
  isGenerating,
  aiAvailable,
  hasUnsavedChanges,
  documentReady
}) => {
  const handleField = (field, value) => {
    onChange({ ...config, [field]: value });
  };

  const handleMixedCount = (type, value) => {
    const num = Math.max(0, Math.min(10, Number(value) || 0));
    const updatedDist = { ...config.typeDistribution, [type]: num };
    onChange({
      ...config,
      typeDistribution: updatedDist
    });
  };

  const mixedValid =
    config.questionType !== 'mixed' ||
    (config.typeDistribution?.mcq || 0) + (config.typeDistribution?.debugging || 0) === Number(config.questionCount);

  const bloomValid = !(config.bloomLevel === 'create' && config.questionType === 'mcq');

  const getMixedDifficultySummary = () => {
    const total = Number(config.questionCount) || 1;
    const easy = Math.floor(total * 0.3);
    const hard = Math.floor(total * 0.25);
    const medium = total - easy - hard;
    return `${easy} Easy, ${medium} Medium, ${hard} Hard`;
  };

  if (!aiAvailable) {
    return (
      <Card className="p-5">
        <div className="flex items-start gap-3 text-xs text-slate-300">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-100 mb-1">AI Generation Unavailable</p>
            <p className="text-slate-400">
              The AI generation provider is not configured on this server. You can continue authoring and managing your educational documents.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5 space-y-4">
      <CardHeader className="pb-3 mb-1">
        <CardTitle>
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Assessment Generation Settings
        </CardTitle>
      </CardHeader>

      <Input
        label="Assessment Title"
        value={config.assessmentTitle}
        onChange={(e) => handleField('assessmentTitle', e.target.value)}
        placeholder="e.g. Python Collections Assessment"
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Question Type"
          value={config.questionType}
          onChange={(e) => handleField('questionType', e.target.value)}
        >
          <option value="mcq">Multiple Choice (MCQ)</option>
          <option value="debugging">Debugging</option>
          <option value="mixed">Mixed (MCQ + Debugging)</option>
        </Select>

        <Select
          label="Question Count"
          value={config.questionCount}
          onChange={(e) => handleField('questionCount', Number(e.target.value))}
        >
          {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'Question' : 'Questions'}
            </option>
          ))}
        </Select>
      </div>

      {config.questionType === 'mixed' && (
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="MCQ Count"
              type="number"
              min={0}
              max={10}
              value={config.typeDistribution?.mcq ?? 0}
              onChange={(e) => handleMixedCount('mcq', e.target.value)}
            />
            <Input
              label="Debugging Count"
              type="number"
              min={0}
              max={10}
              value={config.typeDistribution?.debugging ?? 0}
              onChange={(e) => handleMixedCount('debugging', e.target.value)}
            />
          </div>
          {!mixedValid && (
            <p className="text-[11px] text-rose-400">
              MCQ count + Debugging count must equal {config.questionCount}.
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Difficulty Level"
          value={config.difficulty}
          onChange={(e) => handleField('difficulty', e.target.value)}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
          <option value="mixed">Mixed</option>
        </Select>

        <Select
          label="Target Audience"
          value={config.targetAudience}
          onChange={(e) => handleField('targetAudience', e.target.value)}
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </Select>
      </div>

      {config.difficulty === 'mixed' && (
        <div className="text-[11px] text-slate-400 bg-slate-950/60 px-3 py-2 rounded border border-slate-800">
          Planned distribution: <span className="text-emerald-400 font-medium">{getMixedDifficultySummary()}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Select
          label="Bloom's Taxonomy Level"
          value={config.bloomLevel}
          onChange={(e) => handleField('bloomLevel', e.target.value)}
        >
          <option value="remember">Remember</option>
          <option value="understand">Understand</option>
          <option value="apply">Apply</option>
          <option value="analyze">Analyze</option>
          <option value="evaluate">Evaluate</option>
          <option value="create">Create</option>
        </Select>
        <p className="text-[11px] text-slate-400">
          {BLOOM_DESCRIPTIONS[config.bloomLevel]}
        </p>
        {!bloomValid && (
          <p className="text-[11px] text-rose-400">
            Create-level assessments require Debugging or Mixed question types.
          </p>
        )}
      </div>

      {(config.questionType === 'debugging' ||
        (config.questionType === 'mixed' && (config.typeDistribution?.debugging || 0) > 0)) && (
        <Select
          label="Programming Language"
          value={config.programmingLanguage}
          onChange={(e) => handleField('programmingLanguage', e.target.value)}
        >
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="sql">SQL</option>
        </Select>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-300">
          Additional Instructions (Optional)
        </label>
        <textarea
          rows={2}
          maxLength={1000}
          className="w-full bg-slate-900/90 text-slate-100 text-xs rounded-lg border border-slate-800 p-2.5 focus:border-emerald-500 focus:outline-none"
          placeholder="Specific concepts to emphasize or edge cases to test..."
          value={config.additionalInstructions}
          onChange={(e) => handleField('additionalInstructions', e.target.value)}
        />
      </div>

      <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
        <span>
          Selected source content will be sent to Google Gemini for assessment generation. Avoid submitting confidential material.
        </span>
      </div>

      <Button
        variant="primary"
        size="md"
        className="w-full"
        onClick={onGenerate}
        isLoading={isGenerating}
        disabled={
          isGenerating ||
          !mixedValid ||
          !bloomValid ||
          !config.assessmentTitle.trim() ||
          !documentReady
        }
        leftIcon={Sparkles}
      >
        {hasUnsavedChanges ? 'Save & Generate Assessment' : 'Generate Assessment'}
      </Button>
    </Card>
  );
};
