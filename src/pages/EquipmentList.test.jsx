
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EquipmentList from './EquipmentList';
import { getEquipment } from '../services/api';

vi.mock('../services/api', () => ({
  getEquipment: vi.fn(),
}));

vi.mock('../components/LoadingSpinner', () => ({
  default: () => <div>Loading equipment...</div>,
}));

vi.mock('../components/ErrorMessage', () => ({
  default: ({ message, onRetry }) => (
    <div>
      <p>{message}</p>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

const mockEquipment = [
  { index: 'longsword', name: 'Longsword' },
  { index: 'shield', name: 'Shield' },
  { index: 'backpack', name: 'Backpack' },
  { index: 'chain-mail', name: 'Chain Mail' },
];

function renderEquipmentPage() {
  return render(
    <MemoryRouter>
      <EquipmentList />
    </MemoryRouter>
  );
}

describe('EquipmentList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getEquipment.mockResolvedValue({ results: mockEquipment });
  });

  it('displays the Equipment heading', async () => {
    renderEquipmentPage();

    expect(
      await screen.findByRole('heading', { name: 'Equipment' })
    ).toBeInTheDocument();
  });

  it('displays equipment returned by the API', async () => {
    renderEquipmentPage();

    expect(await screen.findByText('Longsword')).toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('Chain Mail')).toBeInTheDocument();
  });

  it('displays the total equipment count', async () => {
    renderEquipmentPage();

    expect(
      await screen.findByText(/Showing 4 of 4 items/)
    ).toBeInTheDocument();
  });

  it('searches equipment by name', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Longsword');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search equipment by name/i,
      }),
      'Longsword'
    );

    expect(screen.getByText('Longsword')).toBeInTheDocument();
    expect(screen.queryByText('Shield')).not.toBeInTheDocument();
    expect(screen.queryByText('Backpack')).not.toBeInTheDocument();
  });

  it('searches equipment names without case sensitivity', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Longsword');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search equipment by name/i,
      }),
      'lOnGsWoRd'
    );

    expect(screen.getByText('Longsword')).toBeInTheDocument();
    expect(screen.queryByText('Shield')).not.toBeInTheDocument();
  });

  it('supports partial equipment name searches', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Chain Mail');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search equipment by name/i,
      }),
      'chain'
    );

    expect(screen.getByText('Chain Mail')).toBeInTheDocument();
    expect(screen.queryByText('Longsword')).not.toBeInTheDocument();
  });

  it('updates the result count when searching', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Longsword');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search equipment by name/i,
      }),
      'shield'
    );

    expect(screen.getByText(/Showing 1 of 4 items/)).toBeInTheDocument();
  });

  it('displays an empty message when no equipment matches', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Longsword');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search equipment by name/i,
      }),
      'Magic Wand'
    );

    expect(
      screen.getByText(/No equipment found matching "Magic Wand"/i)
    ).toBeInTheDocument();
  });

  it('restores all equipment when the search is cleared', async () => {
    const user = userEvent.setup();
    renderEquipmentPage();

    await screen.findByText('Longsword');

    const searchInput = screen.getByRole('searchbox', {
      name: /search equipment by name/i,
    });

    await user.type(searchInput, 'longsword');
    await user.clear(searchInput);

    expect(screen.getByText('Longsword')).toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
    expect(screen.getByText(/Showing 4 of 4 items/)).toBeInTheDocument();
  });

  it('links equipment to their detail pages', async () => {
    renderEquipmentPage();

    const longswordLink = await screen.findByRole('link', {
      name: 'Longsword',
    });

    expect(longswordLink).toHaveAttribute(
      'href',
      '/equipment/longsword'
    );
  });

  it('displays an empty message when the API returns no equipment', async () => {
    getEquipment.mockResolvedValue({ results: [] });

    renderEquipmentPage();

    expect(
      await screen.findByText(/No equipment found/i)
    ).toBeInTheDocument();
  });

  it('displays an error message when the API request fails', async () => {
    getEquipment.mockRejectedValue(new Error('Network error'));

    renderEquipmentPage();

    expect(await screen.findByText('Network error')).toBeInTheDocument();
  });

  it('allows retrying after an API error', async () => {
    const user = userEvent.setup();

    getEquipment
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ results: mockEquipment });

    renderEquipmentPage();

    await screen.findByText('Network error');

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Longsword')).toBeInTheDocument();
    expect(getEquipment).toHaveBeenCalledTimes(2);
  });
});
