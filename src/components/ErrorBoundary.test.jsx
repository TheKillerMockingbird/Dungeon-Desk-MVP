
import { render, screen, fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';
import { useState } from 'react';

function ThrowingComponent({ shouldThrow = true }) {
  if (shouldThrow) {
    throw new Error('Test rendering error');
  }

  return <p>Component recovered successfully.</p>;
}

function TestHarness() {
  const [shouldThrow, setShouldThrow] = useState(true);

  return (
    <>
      <button onClick={() => setShouldThrow(false)}>
        Fix component
      </button>

      <ErrorBoundary>
        <ThrowingComponent shouldThrow={shouldThrow} />
      </ErrorBoundary>
    </>
  );
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders its children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>Application content</p>
      </ErrorBoundary>
    );

    expect(screen.getByText('Application content')).toBeInTheDocument();
  });

  it('displays a fallback message when a child throws an error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument();
  });

  it('allows the user to retry rendering after an error is resolved', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<TestHarness />);

    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Fix component' }));
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));

    expect(
      screen.getByText('Component recovered successfully.')
    ).toBeInTheDocument();
  });
});
