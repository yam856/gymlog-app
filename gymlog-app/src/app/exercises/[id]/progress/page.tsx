/**
 * Per-Exercise Progress Chart page (Task 3.3).
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Shell } from '@/components/layout';
import { Card, SkeletonList } from '@/components/ui';
import { ProgressChart } from '@/components/charts';
import { api } from '@/lib/api';

interface ProgressPoint {
  date: string;
  maxWeightKg: number;
  volumeKg: number;
}

export default function ExerciseProgressPage() {
  const params = useParams<{ id: string }>();
  const [points, setPoints] = useState<ProgressPoint[] | null>(null);

  useEffect(() => {
    api.get<{ points: ProgressPoint[] }>(`/api/exercises/${params.id}/progress`).then((res) => {
      setPoints(res.points);
    });
  }, [params.id]);

  return (
    <Shell>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Progress</h1>

      {points === null && <SkeletonList count={2} />}

      {points !== null && (
        <div className="space-y-4">
          <Card>
            <ProgressChart
              label="Max Weight"
              unitLabel="kg"
              points={points.map((p) => ({ date: p.date, value: p.maxWeightKg }))}
            />
          </Card>
          <Card>
            <ProgressChart
              label="Volume"
              unitLabel="kg"
              points={points.map((p) => ({ date: p.date, value: p.volumeKg }))}
            />
          </Card>
        </div>
      )}
    </Shell>
  );
}
