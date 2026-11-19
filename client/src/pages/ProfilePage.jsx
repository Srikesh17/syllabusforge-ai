import React, { useState } from 'react';
import {
  User,
  Mail,
  Building,
  Shield,
  CheckCircle2,
  Bell,
  Save,
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useAssessments } from '../context/AssessmentContext';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useAssessments();

  const [displayName, setDisplayName] = useState(user?.name || 'Dr. Elena Vance');
  const [department, setDepartment] = useState(user?.department || 'Computer Science & Engineering');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [criticAuditAlerts, setCriticAuditAlerts] = useState(true);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(displayName, department);
    showToast('Profile information updated in demo session', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          SME Profile & Settings
          <Badge variant="emerald" size="xs">Demo Persona</Badge>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage your Subject Matter Expert reviewer identity and evaluation workspace preferences.
        </p>
      </div>

      {/* Demo Status Notice */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
        <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-300">
          <span className="font-semibold text-emerald-300">Phase 1 Demo Identity: </span>
          You are currently previewing SyllabusForge AI using the labeled sample SME reviewer profile. All changes update local session state. Production user identity and database synchronization will connect in Phase 2.
        </div>
      </div>

      {/* User Overview Banner */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 text-xl font-black shadow-lg shadow-emerald-950/40">
            {displayName.split(' ').map(n => n[0]).join('') || 'EV'}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-slate-100">{displayName}</h3>
              <Badge variant="emerald" size="xs">Senior Content Reviewer</Badge>
              <Badge variant="default" size="xs">Verified SME</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">{user?.email || 'elena.vance@syllabusforge.ai'}</p>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
              <span className="flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-teal-400" />
                {department}
              </span>
              <span>•</span>
              <span>Active Reviewer since Oct 2024</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Edit Form */}
      <Card className="p-6">
        <CardHeader className="pb-3 mb-4">
          <CardTitle>
            <User className="w-4 h-4 text-emerald-400" />
            Reviewer Information
          </CardTitle>
        </CardHeader>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Dr. Elena Vance"
            />
            <Input
              label="Work Email (Read-only in Demo)"
              value={user?.email || 'elena.vance@syllabusforge.ai'}
              disabled
              helperText="Managed by organizational directory"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Academic Department / Division"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Computer Science & Engineering"
            />
            <Input
              label="Assigned Reviewer Role"
              value="Lead SME & Quality Auditor"
              disabled
              helperText="Assigned by Curriculum Administrator"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <Button type="submit" variant="primary" size="sm" leftIcon={Save}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Reviewer Preferences */}
      <Card className="p-6">
        <CardHeader className="pb-3 mb-4">
          <CardTitle>
            <Bell className="w-4 h-4 text-teal-400" />
            Workflow & Notification Preferences
          </CardTitle>
        </CardHeader>

        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div>
              <p className="font-semibold text-slate-200">Autonomous Critic Red-Flag Alerts</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Notify immediately when quality auditor detects severe distractor or grounding failures.
              </p>
            </div>
            <input
              type="checkbox"
              checked={criticAuditAlerts}
              onChange={(e) => setCriticAuditAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div>
              <p className="font-semibold text-slate-200">Daily Batch Triage Digest</p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Summary of pending questions across assigned curriculum tracks.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700"
            />
          </div>
        </div>
      </Card>
    </div>
  );
};
