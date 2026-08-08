'use client';

import React, { useState } from 'react';
import { MuscleGroupIcon } from './MuscleGroupIcon';

export interface ExerciseImageProps {
  imageUrl?: string | null;
  muscleGroup?: string | null;
  alt: string;
  className?: string;
  imageClassName?: string;
}

export const ExerciseImage: React.FC<ExerciseImageProps> = ({
  imageUrl,
  muscleGroup,
  alt,
  className = 'w-10 h-10 rounded-md bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 overflow-hidden',
  imageClassName = 'w-full h-full object-cover'
}) => {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <div className={className} data-testid="exercise-image-container">
        <img
          src={imageUrl}
          alt={alt}
          className={imageClassName}
          onError={() => setHasError(true)}
          data-testid="exercise-image"
        />
      </div>
    );
  }

  return (
    <div className={className} data-testid="muscle-group-fallback">
      <MuscleGroupIcon muscleGroup={muscleGroup} className="w-5 h-5 text-brand-600" />
    </div>
  );
};
