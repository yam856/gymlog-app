/**
 * FormGuideSections — Feature 3: shared presentation of a `FormGuide`.
 *
 * Intentionally has no 'use client' directive and no hooks, so it renders
 * both inside the client-side ExerciseInfoModal and directly in the server
 * component at /exercises/[id].
 */
import type { FormGuide } from '@/lib/exerciseKnowledge';

function CueList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">{title}</h3>
      <ul className="mt-1.5 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-gray-700">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MuscleTags({ muscles, tone }: { muscles: string[]; tone: 'primary' | 'secondary' }) {
  return (
    <>
      {muscles.map((muscle) => (
        <span
          key={muscle}
          className={
            tone === 'primary'
              ? 'rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-800'
              : 'rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600'
          }
        >
          {muscle}
        </span>
      ))}
    </>
  );
}

export function FormGuideSections({ guide }: { guide: FormGuide }) {
  return (
    <div>
      <section>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Target Muscles</h3>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <MuscleTags muscles={guide.targetMuscles.primary} tone="primary" />
          <MuscleTags muscles={guide.targetMuscles.secondary} tone="secondary" />
        </div>
        {guide.targetMuscles.secondary.length > 0 && (
          <p className="mt-1.5 text-xs text-gray-400">Highlighted tags are the primary movers.</p>
        )}
      </section>

      <CueList title="Setup &amp; Angles" items={guide.setup} />
      <CueList title="Body Positioning" items={guide.positioning} />
      <CueList title="Execution &amp; Movement Vector" items={guide.execution} />
      <CueList title="Common Mistakes" items={guide.commonMistakes} />

      {guide.isGeneric && (
        <p className="mt-4 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
          General guidance derived from this exercise&apos;s muscle group and equipment — no
          exercise-specific coaching notes are on file yet.
        </p>
      )}
    </div>
  );
}
