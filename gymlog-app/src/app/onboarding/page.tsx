'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';

export const dynamic = 'force-dynamic';

export default function OnboardingPage() {
  const router = useRouter();

  const handleComplete = () => {
    router.push('/dashboard');
    router.refresh();
  };

  const handleSkip = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6 text-center">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">GymLog</h1>
        <p className="mt-2 text-sm text-slate-400">
          Personalize your training program with AI recommendations.
        </p>
      </div>

      <div className="w-full max-w-2xl mx-auto">
        <OnboardingWizard onComplete={handleComplete} onSkip={handleSkip} />
      </div>
    </div>
  );
}
