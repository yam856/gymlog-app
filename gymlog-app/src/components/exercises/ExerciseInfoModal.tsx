/**
 * ExerciseInfoModal — Feature 3: Exercise Details Modal.
 *
 * Renders the form guidance from `@/lib/exerciseKnowledge`: target
 * musculature, setup angles, body-positioning rules and execution/movement
 * vectors. Content is bundled client-side, so once the exercise metadata is
 * known there is no request — important when opening it mid-set.
 */
'use client';

import { Modal, Skeleton } from '@/components/ui';
import { getFormGuide } from '@/lib/exerciseKnowledge';
import type { EquipmentType, MuscleGroup } from '@/types';
import { FormGuideSections } from './FormGuideSections';
import { ExerciseImage } from './ExerciseImage';

export interface ExerciseInfoMeta {
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

export interface ExerciseInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  /** Null while the exercise metadata is still being fetched. */
  meta: ExerciseInfoMeta | null;
  errorMessage?: string | null;
}

export function ExerciseInfoModal({ isOpen, onClose, name, meta, errorMessage }: ExerciseInfoModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={name} className="max-w-lg">
      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : !meta ? (
        <div className="space-y-2">
          <Skeleton height="1rem" width="40%" />
          <Skeleton height="4rem" />
          <Skeleton height="4rem" />
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3">
            <ExerciseImage
              imageUrl={meta.imageUrl}
              muscleGroup={meta.muscleGroup}
              alt={name}
              className="w-16 h-16 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 overflow-hidden"
            />
            <div>
              <p className="text-xs capitalize font-semibold text-brand-700">
                {meta.muscleGroup.replace('_', ' ')} &middot; {meta.equipment}
                {meta.category ? ` · ${meta.category}` : ''}
              </p>
              {meta.description && <p className="mt-1 text-sm text-gray-600">{meta.description}</p>}
            </div>
          </div>

          <FormGuideSections guide={getFormGuide({ name, ...meta })} />
        </>
      )}
    </Modal>
  );
}
