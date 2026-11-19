import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  GraduationCap,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Info,
  ShieldAlert
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid work email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [demoNotice, setDemoNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/app/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setDemoNotice(null);
    const result = await authService.mockAuthenticate(data.email, data.password);
    setIsSubmitting(false);
    setDemoNotice(result.message);
  };

  const handleExploreDemo = async () => {
    await loginAsDemo();
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#070a13] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-md">
        {/* Header Logo */}
        <div className="text-center mb-8">
          <NavLink to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-950/40">
              <GraduationCap className="w-6 h-6 text-slate-950" />
            </div>
            <span className="font-bold text-xl text-white">SyllabusForge AI</span>
          </NavLink>
          <h2 className="text-xl font-bold text-slate-100">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-1">Sign in to review and audit technical assessments</p>
        </div>

        {/* Demo Fast-Track Callout Card */}
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold block text-emerald-200 mb-1">Phase 1 Frontend Demonstration</span>
              Real PostgreSQL authentication will arrive in Phase 2. Use the instant demo entry point below to explore as a Senior SME reviewer.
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
              Explore Demo (as Dr. Elena Vance)
            </Button>
          </div>
        </div>

        {/* Login Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Work Email"
              type="email"
              placeholder="sme@university.edu"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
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
            </div>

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
              Sign In to Account
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <NavLink to="/signup" className="text-emerald-400 hover:underline font-medium">
              Create an account
            </NavLink>
          </div>
        </Card>

        {/* Back link */}
        <div className="text-center mt-6">
          <NavLink to="/" className="text-xs text-slate-400 hover:text-slate-300 transition-colors">
            &larr; Return to SyllabusForge homepage
          </NavLink>
        </div>
      </div>
    </div>
  );
};
