import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExerciseImage } from '../ExerciseImage';
import { ExerciseInfoModal } from '../ExerciseInfoModal';

describe('ExerciseImage Component', () => {
  it('renders image when imageUrl is provided', () => {
    render(
      <ExerciseImage
        imageUrl="https://example.com/bench.jpg"
        muscleGroup="chest"
        alt="Bench Press"
      />
    );

    const img = screen.getByTestId('exercise-image') as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toBe('https://example.com/bench.jpg');
    expect(img.alt).toBe('Bench Press');
  });

  it('renders muscle group fallback icon when imageUrl is null or missing', () => {
    render(
      <ExerciseImage
        imageUrl={null}
        muscleGroup="chest"
        alt="Bench Press"
      />
    );

    expect(screen.queryByTestId('exercise-image')).not.toBeInTheDocument();
    const fallback = screen.getByTestId('muscle-group-fallback');
    expect(fallback).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /chest icon/i })).toBeInTheDocument();
  });

  it('falls back to muscle group icon when image fails to load (onError)', () => {
    render(
      <ExerciseImage
        imageUrl="https://example.com/broken-link.jpg"
        muscleGroup="back"
        alt="Barbell Row"
      />
    );

    const img = screen.getByTestId('exercise-image');
    fireEvent.error(img);

    expect(screen.queryByTestId('exercise-image')).not.toBeInTheDocument();
    expect(screen.getByTestId('muscle-group-fallback')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /back icon/i })).toBeInTheDocument();
  });

  it('renders default icon when muscleGroup is unknown or undefined', () => {
    render(
      <ExerciseImage
        imageUrl={null}
        muscleGroup={null}
        alt="Custom Exercise"
      />
    );

    expect(screen.getByRole('img', { name: /default exercise icon/i })).toBeInTheDocument();
  });
});

describe('ExerciseInfoModal with ExerciseImage', () => {
  it('renders modal with image when meta has imageUrl', () => {
    render(
      <ExerciseInfoModal
        isOpen={true}
        onClose={jest.fn()}
        name="Bench Press"
        meta={{
          muscleGroup: 'chest',
          equipment: 'barbell',
          category: 'compound',
          description: 'Classic chest exercise',
          imageUrl: 'https://example.com/bench.png'
        }}
      />
    );

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    const img = screen.getByTestId('exercise-image') as HTMLImageElement;
    expect(img.src).toBe('https://example.com/bench.png');
  });

  it('renders modal with fallback icon when imageUrl is missing', () => {
    render(
      <ExerciseInfoModal
        isOpen={true}
        onClose={jest.fn()}
        name="Barbell Squat"
        meta={{
          muscleGroup: 'legs',
          equipment: 'barbell',
          category: 'compound',
          description: 'Leg builder',
          imageUrl: null
        }}
      />
    );

    expect(screen.getByTestId('muscle-group-fallback')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /legs icon/i })).toBeInTheDocument();
  });
});
