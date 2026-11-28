import React, { useState, useEffect } from 'react';
import {
  User,
  Building,
  Save,
  Globe,
  Briefcase,
  BookOpen,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { userApi } from '../services/userApi.js';
import { useAuth } from '../context/AuthContext';

export const ProfilePage = () => {
  const { user, updateUserState } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [designation, setDesignation] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [bio, setBio] = useState('');
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    async function fetchProfile() {
      try {
        const profile = await userApi.getProfile();
        setFullName(profile.fullName || '');
        setEmail(profile.email || '');
        setRole(profile.role || 'educator');
        setOrganization(profile.organization || '');
        setDesignation(profile.designation || '');
        setSpecialization(profile.specialization || '');
        setBio(profile.bio || '');
        setTimezone(profile.timezone || 'UTC');
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const updated = await userApi.updateProfile({
        fullName,
        organization,
        designation,
        specialization,
        bio,
        timezone
      });
      updateUserState({ fullName: updated.fullName });
      setSuccessMessage('Profile updated successfully.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = fullName
    ? fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          Educator Profile & Settings
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage your personal information, institutional affiliation, and workspace preferences.
        </p>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 text-xl font-black shadow-lg shadow-emerald-950/40">
            {initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-slate-100">{fullName}</h3>
              <Badge variant="emerald" size="xs">
                {role}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">{email}</p>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
              {organization && (
                <span className="flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-teal-400" />
                  {organization}
                </span>
              )}
              {designation && (
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  {designation}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <CardHeader className="pb-3 mb-4">
          <CardTitle>
            <User className="w-4 h-4 text-emerald-400" />
            Profile Details
          </CardTitle>
        </CardHeader>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dr. Jane Smith"
            />
            <Input
              label="Email Address"
              value={email}
              disabled
              helperText="Email address is associated with your account"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization / University"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Stanford University"
            />
            <Input
              label="Designation / Title"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Professor of Computer Science"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Specialization / Department"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Algorithms & Data Structures"
            />
            <Input
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="UTC"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Biography / Teaching Background
            </label>
            <textarea
              rows={4}
              className="w-full bg-slate-900/90 text-slate-100 text-xs rounded-lg border border-slate-800 p-3 leading-relaxed focus:border-emerald-500 focus:outline-none transition-colors"
              placeholder="Brief professional background or curriculum focus..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={saving}
              leftIcon={Save}
            >
              Save Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
