import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AssessmentProvider } from './context/AssessmentContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { NotFoundPage } from './pages/NotFoundPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const DocumentsPage = lazy(() => import('./pages/DocumentsPage').then((m) => ({ default: m.DocumentsPage })));
const StudioPage = lazy(() => import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })));
const QuestionBankPage = lazy(() => import('./pages/QuestionBankPage').then((m) => ({ default: m.QuestionBankPage })));
const GenerationHistoryPage = lazy(() => import('./pages/GenerationHistoryPage').then((m) => ({ default: m.GenerationHistoryPage })));
const AssessmentDetailPage = lazy(() => import('./pages/AssessmentDetailPage').then((m) => ({ default: m.AssessmentDetailPage })));
const AuditorPage = lazy(() => import('./pages/AuditorPage').then((m) => ({ default: m.AuditorPage })));
const HumanReviewPage = lazy(() => import('./pages/HumanReviewPage').then((m) => ({ default: m.HumanReviewPage })));
const ReviewDetailPage = lazy(() => import('./pages/ReviewDetailPage').then((m) => ({ default: m.ReviewDetailPage })));
const AssessmentsPage = lazy(() => import('./pages/AssessmentsPage').then((m) => ({ default: m.AssessmentsPage })));
const AssessmentBuilderPage = lazy(() => import('./pages/AssessmentBuilderPage').then((m) => ({ default: m.AssessmentBuilderPage })));
const AssessmentPreviewPage = lazy(() => import('./pages/AssessmentPreviewPage').then((m) => ({ default: m.AssessmentPreviewPage })));
const ExportHistoryPage = lazy(() => import('./pages/ExportHistoryPage').then((m) => ({ default: m.ExportHistoryPage })));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const AIEvaluationPage = lazy(() => import('./pages/AIEvaluationPage').then((m) => ({ default: m.AIEvaluationPage })));
const AutomationsPage = lazy(() => import('./pages/AutomationsPage').then((m) => ({ default: m.AutomationsPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));

function RouteFallback() {
  return (
    <div className="p-10 text-center text-sm text-slate-400">
      Loading workspace...
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AssessmentProvider>
            <Suspense fallback={<RouteFallback />}>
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
            </Suspense>
          </AssessmentProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
