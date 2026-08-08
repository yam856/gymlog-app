import React from 'react';

export interface MuscleGroupIconProps {
  muscleGroup?: string | null;
  className?: string;
}

export const MuscleGroupIcon: React.FC<MuscleGroupIconProps> = ({
  muscleGroup,
  className = 'w-6 h-6'
}) => {
  const mg = (muscleGroup || '').toLowerCase().replace(/_/g, ' ');

  if (mg.includes('chest')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Chest icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    );
  }

  if (mg.includes('back')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Back icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  }

  if (mg.includes('shoulder')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Shoulders icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7 7 7M5 19l7-7 7 7" />
      </svg>
    );
  }

  if (mg.includes('arm') || mg.includes('bicep') || mg.includes('tricep')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Arms icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    );
  }

  if (mg.includes('leg') || mg.includes('glute')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Legs icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    );
  }

  if (mg.includes('core') || mg.includes('ab')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Core icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }

  if (mg.includes('cardio')) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Cardio icon" role="img">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    );
  }

  // Default dumbbell / weight icon for full_body or unmapped muscle groups
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Default exercise icon" role="img">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
};
