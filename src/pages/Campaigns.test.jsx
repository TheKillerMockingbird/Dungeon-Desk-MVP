
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CampaignsProvider } from '../context/CampaignsContext';
import Campaigns from './Campaigns';

const STORAGE_KEY = 'dungeon-desk-campaigns';

const mockCampaigns = [
  {
    id: 'campaign-1',
    name: 'The Lost Kingdom',
    createdAt: '2026-01-15T12:00:00.000Z',
    notes: [],
  },
  {
    id: 'campaign-2',
    name: 'Shadows of the Underdark',
    createdAt: '2026-02-20T12:00:00.000Z',
    notes: [
      {
        id: 'note-1',
        title: 'Session One',
        content: 'The adventure begins.',
        updatedAt: '2026-02-20T12:00:00.000Z',
      },
    ],
  },
];

function renderCampaigns(campaigns = []) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));

  return render(
    <MemoryRouter>
      <CampaignsProvider>
        <Campaigns />
      </CampaignsProvider>
    </MemoryRouter>
  );
}

describe('Campaigns Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1. Basic page rendering
  it('renders the Campaign Library heading', () => {
    renderCampaigns();

    expect(
      screen.getByRole('heading', { name: /campaign library/i })
    ).toBeInTheDocument();
  });

  // 2. Page description
  it('displays the campaign library description', () => {
    renderCampaigns();

    expect(
      screen.getByText(/keep your adventures organized/i)
    ).toBeInTheDocument();
  });

  // 3. Create campaign section
  it('renders the create campaign form', () => {
    renderCampaigns();

    expect(
      screen.getByRole('heading', { name: /create a new campaign/i })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/campaign name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /create campaign/i })
    ).toBeInTheDocument();
  });

  // 4. Empty state
  it('displays an empty state when there are no campaigns', () => {
    renderCampaigns();

    expect(
      screen.getByRole('heading', { name: /no campaigns yet/i })
    ).toBeInTheDocument();
  });

  // 5. Empty state description
  it('displays helpful text in the empty state', () => {
    renderCampaigns();

    expect(
      screen.getByText(/your next great adventure starts here/i)
    ).toBeInTheDocument();
  });

  // 6. Empty campaign count
  it('displays a total count of zero campaigns', () => {
    renderCampaigns();

    expect(screen.getByText('0 total')).toBeInTheDocument();
  });

  // 7. Create a campaign
  it('creates a campaign when the form is submitted', async () => {
    const user = userEvent.setup();

    renderCampaigns();

    await user.type(
      screen.getByLabelText(/campaign name/i),
      "The Dragon's Lair"
    );

    await user.click(
      screen.getByRole('button', { name: /create campaign/i })
    );

    expect(
      screen.getByRole('heading', { name: "The Dragon's Lair" })
    ).toBeInTheDocument();

    expect(screen.getByText('1 total')).toBeInTheDocument();
  });

  // 8. Trim campaign names
  it('trims whitespace from a campaign name', async () => {
    const user = userEvent.setup();

    renderCampaigns();

    await user.type(
      screen.getByLabelText(/campaign name/i),
      '   Dragon Quest   '
    );

    await user.click(
      screen.getByRole('button', { name: /create campaign/i })
    );

    expect(
      screen.getByRole('heading', { name: 'Dragon Quest' })
    ).toBeInTheDocument();
  });

  // 9. Clear input after creation
  it('clears the campaign name input after creating a campaign', async () => {
    const user = userEvent.setup();

    renderCampaigns();

    const nameInput = screen.getByLabelText(/campaign name/i);

    await user.type(nameInput, 'New Adventure');

    await user.click(
      screen.getByRole('button', { name: /create campaign/i })
    );

    expect(nameInput).toHaveValue('');
  });

  // 10. Prevent empty campaign names
  it('disables the create button when the campaign name is empty', () => {
    renderCampaigns();

    expect(
      screen.getByRole('button', { name: /create campaign/i })
    ).toBeDisabled();
  });

  // 11. Prevent whitespace-only campaign names
  it('disables the create button when the name contains only whitespace', async () => {
    const user = userEvent.setup();

    renderCampaigns();

    const nameInput = screen.getByLabelText(/campaign name/i);

    await user.type(nameInput, '   ');

    expect(
      screen.getByRole('button', { name: /create campaign/i })
    ).toBeDisabled();
  });

  // 12. Display existing campaigns
  it('displays all existing campaigns', () => {
    renderCampaigns(mockCampaigns);

    expect(
      screen.getByRole('heading', { name: 'The Lost Kingdom' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Shadows of the Underdark' })
    ).toBeInTheDocument();
  });

  // 13. Display correct campaign count
  it('displays the total number of campaigns', () => {
    renderCampaigns(mockCampaigns);

    expect(screen.getByText('2 total')).toBeInTheDocument();
  });

  // 14. Display note count
  it('displays the correct note count for each campaign', () => {
    renderCampaigns(mockCampaigns);

    const firstCampaign = screen
      .getByRole('heading', { name: 'The Lost Kingdom' })
      .closest('article');

    const secondCampaign = screen
      .getByRole('heading', { name: 'Shadows of the Underdark' })
      .closest('article');

    expect(within(firstCampaign).getByText('0 notes')).toBeInTheDocument();
    expect(within(secondCampaign).getByText('1 note')).toBeInTheDocument();
  });

  
  // 15. Notebook links
  it('links each campaign to its notebook', () => {
    renderCampaigns(mockCampaigns);

    const notebookLinks = screen.getAllByRole('link', {
      name: /open notebook/i,
    });

    expect(notebookLinks).toHaveLength(2);

    expect(notebookLinks[0]).toHaveAttribute(
      'href',
      '/campaigns/campaign-1'
    );

    expect(notebookLinks[1]).toHaveAttribute(
      'href',
      '/campaigns/campaign-2'
    );
  });


  // 16. Display campaign creation date
  it('displays the campaign creation date', () => {
    renderCampaigns(mockCampaigns);

    const firstCampaign = screen
      .getByRole('heading', { name: 'The Lost Kingdom' })
      .closest('article');

    expect(
      within(firstCampaign).getByText(/created/i)
    ).toBeInTheDocument();
  });

  // 17. Delete button accessibility
  it('provides a delete button for each campaign', () => {
    renderCampaigns(mockCampaigns);

    expect(screen.getAllByRole('button', { name: /delete/i })).toHaveLength(2);
  });

  // 18. Delete a campaign
  it('deletes a campaign when deletion is confirmed', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderCampaigns(mockCampaigns);

    const firstCampaign = screen
      .getByRole('heading', { name: 'The Lost Kingdom' })
      .closest('article');

    await user.click(
      within(firstCampaign).getByRole('button', { name: /delete/i })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to delete "The Lost Kingdom" and all its notes?'
    );

    expect(
      screen.queryByRole('heading', { name: 'The Lost Kingdom' })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Shadows of the Underdark' })
    ).toBeInTheDocument();

    expect(screen.getByText('1 total')).toBeInTheDocument();

    confirmSpy.mockRestore();
  });

  // 19. Cancel campaign deletion
  it('keeps a campaign when deletion is cancelled', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    renderCampaigns(mockCampaigns);

    const firstCampaign = screen
      .getByRole('heading', { name: 'The Lost Kingdom' })
      .closest('article');

    await user.click(
      within(firstCampaign).getByRole('button', { name: /delete/i })
    );

    expect(
      screen.getByRole('heading', { name: 'The Lost Kingdom' })
    ).toBeInTheDocument();

    expect(screen.getByText('2 total')).toBeInTheDocument();

    confirmSpy.mockRestore();
  });

  // 20. Persist campaigns in localStorage
  it('saves newly created campaigns to localStorage', async () => {
    const user = userEvent.setup();

    renderCampaigns();

    await user.type(
      screen.getByLabelText(/campaign name/i),
      'Persistent Adventure'
    );

    await user.click(
      screen.getByRole('button', { name: /create campaign/i })
    );

    await waitFor(() => {
      const savedCampaigns = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedCampaigns).toHaveLength(1);
      expect(savedCampaigns[0].name).toBe('Persistent Adventure');
    });
  });
});
