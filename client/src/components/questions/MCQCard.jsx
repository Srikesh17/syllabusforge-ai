import React, { useState } from 'react';
import { Check, Eye, EyeOff, BookOpen } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const MCQCard = ({ question, index, showAnswerDefault = false }) => {
  const [showAnswer, setShowAnswer] = useState(showAnswerDefault);

  const options = question.question_data?.options || question.options || [];
  const correctOptionId = question.question_data?.correctOptionId || question.correctOptionId;
  const evidence = question.source_evidence || question.sourceEvidence || [];
  const bloomLevel = question.bloom_level || question.bloomLevel;
  const questionText = question.question_text || question.question;

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2 flex-wrap">
          {index !== undefined && (
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Q{index + 1}
            </span>
          )}
          <Badge variant="sky" size="xs">MCQ</Badge>
          <Badge variant="auto" size="xs">{question.difficulty}</Badge>
          <Badge variant="teal" size="xs">Bloom: {bloomLevel}</Badge>
          {question.topic && <Badge variant="default" size="xs">{question.topic}</Badge>}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAnswer(!showAnswer)}
          leftIcon={showAnswer ? EyeOff : Eye}
          className="text-xs shrink-0"
        >
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </Button>
      </div>

      <p className="text-sm text-slate-100 font-medium leading-relaxed">
        {questionText}
      </p>

      <div className="space-y-2">
        {options.map((opt) => {
          const isCorrect = showAnswer && opt.id === correctOptionId;
          return (
            <div
              key={opt.id}
              className={`p-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200 font-semibold'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[11px] shrink-0 ${
                    isCorrect
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {opt.id}
                </span>
                <span>{opt.text}</span>
              </div>
              {isCorrect && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold shrink-0">
                  <Check className="w-3.5 h-3.5" />
                  <span>Correct</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAnswer && (
        <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-2 text-xs">
          <div>
            <span className="font-semibold text-slate-300">Explanation: </span>
            <span className="text-slate-400 leading-relaxed">{question.explanation}</span>
          </div>
        </div>
      )}

      {evidence.length > 0 && (
        <div className="pt-2 border-t border-slate-800/60 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Source Evidence</span>
          </div>
          {evidence.map((ev, idx) => (
            <div key={idx} className="text-[11px] text-slate-400 bg-slate-950/50 p-2 rounded border border-slate-800/60">
              <span className="font-mono text-emerald-400 mr-1.5">[{ev.sectionId}]</span>
              <span className="italic">"{ev.quote}"</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
