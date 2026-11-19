import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  GraduationCap,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  ShieldAlert,
  Info,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const signupSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid work email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [demoNotice, setDemoNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const passwordVal = watch('password', '');

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strengthScore = getPasswordStrength(passwordVal);

  const getStrengthMeta = () => {
    if (!passwordVal) return { label: 'Empty', color: 'bg-slate-800' };
    if (strengthScore <= 1) return { label: 'Weak', color: 'bg-rose-500' };
    if (strengthScore === 2 || strengthScore === 3) return { label: 'Medium', color: 'bg-amber-500' };
    return { label: 'Strong', color: 'bg-emerald-500' };
  };

  const strengthMeta = getStrengthMeta();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setDemoNotice(null);
    const result = await authService.mockSignup(data);
    setIsSubmitting(false);
    setDemoNotice(result.message);
  };

  const handleExploreDemo = async () => {
    await loginAsDemo();
    navigate('/app/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#070a13] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <NavLink to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-950/40">
              <GraduationCap className="w-6 h-6 text-slate-950" />
            </div>
            <span className="font-bold text-xl text-white">SyllabusForge AI</span>
          </NavLink>
          <h2 className="text-xl font-bold text-slate-100">Create SME Reviewer Account</h2>
          <p className="text-xs text-slate-400 mt-1">Join technical curriculum teams building audited assessments</p>
        </div>

        {/* Explore Demo notice */}
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold block text-emerald-200 mb-1">Instant Demo Available</span>
              You can explore the full interactive dashboard right now without creating an account.
            </div>
          </div>
          <div className="mt-3">
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="w-full"
              onClick={handleExploreDemo}
              rightIcon={ArrowRight}
            >
              Skip Registration & Explore Demo
            </Button>
          </div>
        </div>

        {/* Signup Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="Dr. Elena Vance"
              leftIcon={User}
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            <Input
              label="Work Email"
              type="email"
              placeholder="elena@university.edu"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 8 characters"
                leftIcon={Lock}
                rightIcon={() => (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
                error={errors.password?.message}
                {...register('password')}
              />

              {/* Password strength indicator */}
              {passwordVal && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Password strength:</span>
                    <span className="font-medium text-slate-300">{strengthMeta.label}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${strengthScore >= 1 ? strengthMeta.color : 'bg-transparent'}`} />
                    <div className={`h-full ${strengthScore >= 2 ? strengthMeta.color : 'bg-transparent'}`} />
                    <div className={`h-full ${strengthScore >= 3 ? strengthMeta.color : 'bg-transparent'}`} />
                    <div className={`h-full ${strengthScore >= 4 ? strengthMeta.color : 'bg-transparent'}`} />
                  </div>
                </div>
              )}
            </div>

            <Input
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Re-enter password"
              leftIcon={Lock}
              rightIcon={() => (
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-200"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            {demoNotice && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2 animate-in fade-in">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{demoNotice}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="secondary"
              size="md"
              className="w-full"
              isLoading={isSubmitting}
            >
              Register Account
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <NavLink to="/login" className="text-emerald-400 hover:underline font-medium">
              Log in
            </NavLink>
          </div>
        </Card>

        <div className="text-center mt-6">
          <NavLink to="/" className="text-xs text-slate-400 hover:text-slate-300 transition-colors">
            &larr; Return to SyllabusForge homepage
          </NavLink>
        </div>
      </div>
    </div>
  );
};
