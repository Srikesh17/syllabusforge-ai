import React, { useState } from 'react';
import { Code2, Eye, EyeOff, BookOpen, Bug } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const DebuggingCard = ({ question, index, showAnswerDefault = false }) => {
  const [showSolution, setShowSolution] = useState(showAnswerDefault);

  const data = question.question_data || question;
  const language = data.language || 'python';
  const buggyCode = data.buggyCode || '';
  const expectedBehavior = data.expectedBehavior || '';
  const bugDescription = data.bugDescription || '';
  const correctedCode = data.correctedCode || '';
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
          <Badge variant="purple" size="xs">Debugging</Badge>
          <Badge variant="indigo" size="xs">{language}</Badge>
          <Badge variant="auto" size="xs">{question.difficulty}</Badge>
          <Badge variant="teal" size="xs">Bloom: {bloomLevel}</Badge>
          {question.topic && <Badge variant="default" size="xs">{question.topic}</Badge>}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowSolution(!showSolution)}
          leftIcon={showSolution ? EyeOff : Eye}
          className="text-xs shrink-0"
        >
          {showSolution ? 'Hide Solution' : 'Show Solution'}
        </Button>
      </div>

      <p className="text-sm text-slate-100 font-medium leading-relaxed">
        {questionText}
      </p>

      {expectedBehavior && (
        <div className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
          <span className="font-semibold text-slate-200">Expected Behavior: </span>
          {expectedBehavior}
        </div>
      )}

      <div className="rounded-lg bg-slate-950 border border-slate-800 overflow-hidden font-mono text-xs">
        <div className="bg-slate-900/90 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-slate-400 text-[11px]">
          <span className="flex items-center gap-1.5">
            <Bug className="w-3.5 h-3.5 text-rose-400" /> Defective Code ({language})
          </span>
        </div>
        <pre className="p-3 text-rose-200/90 overflow-x-auto leading-relaxed">
          <code>{buggyCode}</code>
        </pre>
      </div>

      {showSolution && (
        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg">
            <span className="font-semibold text-amber-300">Defect Identified: </span>
            {bugDescription}
          </div>

          <div className="rounded-lg bg-slate-950 border border-emerald-500/30 overflow-hidden font-mono text-xs">
            <div className="bg-slate-900/90 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-emerald-400 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> Corrected Code ({language})
              </span>
            </div>
            <pre className="p-3 text-emerald-300/90 overflow-x-auto leading-relaxed">
              <code>{correctedCode}</code>
            </pre>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs">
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
