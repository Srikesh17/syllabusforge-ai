import React, { createContext, useContext, useState, useEffect } from 'react';
import { assessmentService } from '../services/assessmentService.js';
import { MOCK_AUDIT_REPORTS } from '../data/mockAuditReports.js';

const AssessmentContext = createContext(null);

export const AssessmentProvider = ({ children }) => {
  const [questions, setQuestions] = useState([]);
  const [auditReports, setAuditReports] = useState(MOCK_AUDIT_REPORTS);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  const loadQuestions = async () => {
    setLoading(true);
    const data = await assessmentService.fetchQuestions();
    setQuestions(data);
    setLoading(false);
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const approveQuestion = async (id) => {
    const updated = await assessmentService.updateQuestionStatus(id, 'Approved');
    setQuestions(updated);
    showToast(`Question #${id} approved.`, 'success');
  };

  const rejectQuestion = async (id) => {
    const updated = await assessmentService.updateQuestionStatus(id, 'Rejected');
    setQuestions(updated);
    showToast(`Question #${id} rejected.`, 'error');
  };

  const requestRevision = async (id) => {
    const updated = await assessmentService.updateQuestionStatus(id, 'Needs Revision');
    setQuestions(updated);
    showToast(`Question #${id} flagged for revision.`, 'warning');
  };

  const updateQuestion = async (id, updatedFields) => {
    const updated = await assessmentService.updateQuestionContent(id, updatedFields);
    setQuestions(updated);
    showToast(`Question #${id} updated successfully.`, 'success');
  };

  const resetData = async () => {
    const defaultData = await assessmentService.resetDemoData();
    setQuestions(defaultData);
    showToast('Question bank reset.', 'info');
  };

  const totalQuestions = questions.length;
  const approvedCount = questions.filter((q) => q.status === 'Approved').length;
  const flaggedCount = questions.filter((q) => q.status === 'Needs Revision' || q.status === 'Rejected').length;
  const pendingCount = questions.filter((q) => q.status === 'Pending Review').length;
  const estimatedReviewTimeMinutes = Math.max(1, Math.round((flaggedCount + pendingCount) * 3.5));

  return (
    <AssessmentContext.Provider
      value={{
        questions,
        auditReports,
        loading,
        toastMessage,
        showToast,
        approveQuestion,
        rejectQuestion,
        requestRevision,
        updateQuestion,
        resetData,
        stats: {
          totalQuestions,
          approvedCount,
          flaggedCount,
          pendingCount,
          estimatedReviewTimeMinutes
        }
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
};

export const useAssessments = () => {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error('useAssessments must be used within an AssessmentProvider');
  }
  return context;
};
