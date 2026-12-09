import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AssessmentProvider } from './context/AssessmentContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { StudioPage } from './pages/StudioPage';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { GenerationHistoryPage } from './pages/GenerationHistoryPage';
import { AssessmentDetailPage } from './pages/AssessmentDetailPage';
import { AuditorPage } from './pages/AuditorPage';
import { HumanReviewPage } from './pages/HumanReviewPage';
import { ReviewDetailPage } from './pages/ReviewDetailPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { AssessmentBuilderPage } from './pages/AssessmentBuilderPage';
import { AssessmentPreviewPage } from './pages/AssessmentPreviewPage';
import { ExportHistoryPage } from './pages/ExportHistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AIEvaluationPage } from './pages/AIEvaluationPage';
import { AutomationsPage } from './pages/AutomationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AssessmentProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="studio" element={<StudioPage />} />
              <Route path="studio/:documentId" element={<StudioPage />} />
              <Route path="questions" element={<QuestionBankPage />} />
              <Route path="generations" element={<GenerationHistoryPage />} />
              <Route path="generations/:batchId" element={<AssessmentDetailPage />} />
              <Route path="auditor" element={<AuditorPage />} />
              <Route path="reviews" element={<HumanReviewPage />} />
              <Route path="reviews/:questionId" element={<ReviewDetailPage />} />
              <Route path="assessments" element={<AssessmentsPage />} />
              <Route path="assessments/:assessmentId" element={<AssessmentBuilderPage />} />
              <Route path="assessment-versions/:versionId/preview" element={<AssessmentPreviewPage />} />
              <Route path="exports" element={<ExportHistoryPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="evaluation" element={<AIEvaluationPage />} />
              <Route path="automations" element={<AutomationsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AssessmentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
