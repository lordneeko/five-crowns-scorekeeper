// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CardPickerSheet } from './CardPickerSheet.tsx';

afterEach(() => {
  cleanup();
});

const mockPlayer = {
  id: 'p_1',
  name: 'Alice',
  color: 'purple' as const,
  seatOrder: 0,
};

describe('CardPickerSheet', () => {
  it('calculates tapped cards with round wild precedence and saves entry', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <CardPickerSheet
        isOpen={true}
        player={mockPlayer}
        round={4} // 6s are wild (20 pts)
        onClose={onClose}
        onSave={onSave}
      />,
    );

    expect(screen.getByText(/Round 4 • 6s Wild \(20 pts\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /6\s*20 pts/i }));
    fireEvent.click(screen.getByRole('button', { name: /JOKER\s*50 pts/i }));
    fireEvent.click(screen.getByRole('button', { name: /^3\s*3 pts$/i }));

    const saveBtn = screen.getByRole('button', { name: 'Save 73 pts' });
    fireEvent.click(saveBtn);

    expect(onSave).toHaveBeenCalledWith({
      playerId: 'p_1',
      wentOut: false,
      cards: ['6', 'JOKER', '3'],
      manualPoints: null,
    });
  });

  it('supports one-tap Went Out (0 pts) and manual entry mode', () => {
    const onSave = vi.fn();
    render(
      <CardPickerSheet
        isOpen={true}
        player={mockPlayer}
        round={1}
        onClose={() => {}}
        onSave={onSave}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Went Out \(0 pts\)/i }));
    expect(onSave).toHaveBeenLastCalledWith({
      playerId: 'p_1',
      wentOut: true,
      cards: [],
      manualPoints: null,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Manual' }));
    const input = screen.getByLabelText('Enter Round Points Directly');
    fireEvent.change(input, { target: { value: '42' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 42 pts' }));

    expect(onSave).toHaveBeenLastCalledWith({
      playerId: 'p_1',
      wentOut: false,
      cards: [],
      manualPoints: 42,
    });
  });
});
