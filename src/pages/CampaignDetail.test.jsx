
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { CampaignsProvider } from '../context/CampaignsContext';
import CampaignDetail from './CampaignDetail';

const STORAGE_KEY = 'dungeon-desk-campaigns';

const mockCampaigns = [
  {
    id: 'campaign-1',
    name: 'The Lost Kingdom',
    createdAt: '2026-01-15T12:00:00.000Z',
    notes: [
      {
        id: 'note-1',
        title: 'Session One',
        content: 'The party enters the ancient forest.',
        updatedAt: '2026-02-20T12:00:00.000Z',
      },
      {
        id: 'note-2',
        title: 'Important NPCs',
        content: 'The mysterious wizard...',
        updatedAt: '2026-02-21T12:00:00.000Z',
      },
    ],
  },
];

function renderCampaignDetail(campaigns = mockCampaigns, campaignId = 'campaign-1') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));

  return render(
    <MemoryRouter initialEntries={[`/campaigns/${campaignId}`]}>
      <CampaignsProvider>
        <Routes>
          <Route
            path="/campaigns/:campaignId"
            element={<CampaignDetail />}
          />
          <Route
            path="/campaigns/:campaignId/notes/:noteId"
            element={<h1>Note Editor</h1>}
          />
          <Route
            path="/campaigns"
            element={<h1>Campaign Library</h1>}
          />
        </Routes>
      </CampaignsProvider>
    </MemoryRouter>
  );
}

describe('Campaign Detail Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1. Display campaign heading
  it('renders the campaign name as the page heading', () => {
    renderCampaignDetail();

    expect(
      screen.getByRole('heading', { name: 'The Lost Kingdom' })
    ).toBeInTheDocument();
  });

  // 2. Page description
  it('displays the campaign notebook description', () => {
    renderCampaignDetail();

    expect(
      screen.getByText(/your campaign notebook/i)
    ).toBeInTheDocument();
  });

  // 3. Back navigation
  it('provides a link back to the Campaign Library', () => {
    renderCampaignDetail();

    expect(
      screen.getByRole('link', { name: /back to campaign library/i })
    ).toHaveAttribute('href', '/campaigns');
  });

  // 4. Create note section
  it('renders the create note form', () => {
    renderCampaignDetail();

    expect(
      screen.getByRole('heading', { name: /create a new note/i })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/note title/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /create note/i })
    ).toBeInTheDocument();
  });

  // 5. Empty state
  it('displays an empty state when the campaign has no notes', () => {
    const emptyCampaign = [
      {
        ...mockCampaigns[0],
        notes: [],
      },
    ];

    renderCampaignDetail(emptyCampaign);

    expect(
      screen.getByRole('heading', { name: /your notebook is empty/i })
    ).toBeInTheDocument();
  });

  // 6. Empty state description
  it('displays helpful text in the empty state', () => {
    const emptyCampaign = [
      {
        ...mockCampaigns[0],
        notes: [],
      },
    ];

    renderCampaignDetail(emptyCampaign);

    expect(
      screen.getByText(/create your first note to start recording/i)
    ).toBeInTheDocument();
  });

  // 7. Empty note count
  it('displays zero notes when the campaign is empty', () => {
    const emptyCampaign = [
      {
        ...mockCampaigns[0],
        notes: [],
      },
    ];

    renderCampaignDetail(emptyCampaign);

    expect(screen.getByText('0 notes')).toBeInTheDocument();
  });

  // 8. Display existing notes
  it('displays all existing notes', () => {
    renderCampaignDetail();

    expect(
      screen.getByRole('heading', { name: 'Session One' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Important NPCs' })
    ).toBeInTheDocument();
  });

  // 9. Display note count
  it('displays the total number of notes', () => {
    renderCampaignDetail();

    expect(screen.getByText('2 notes')).toBeInTheDocument();
  });

  // 10. Singular note count
  it('uses singular wording when there is only one note', () => {
    const oneNoteCampaign = [
      {
        ...mockCampaigns[0],
        notes: [mockCampaigns[0].notes[0]],
      },
    ];

    renderCampaignDetail(oneNoteCampaign);

    expect(screen.getByText('1 note')).toBeInTheDocument();
  });

  // 11. Correct note links
  it('links each note to its editor page', () => {
    renderCampaignDetail();

    const noteLinks = screen.getAllByRole('link', {
      name: /open note/i,
    });

    expect(noteLinks).toHaveLength(2);

    expect(noteLinks[0]).toHaveAttribute(
      'href',
      '/campaigns/campaign-1/notes/note-1'
    );

    expect(noteLinks[1]).toHaveAttribute(
      'href',
      '/campaigns/campaign-1/notes/note-2'
    );
  });

  // 12. Display note update dates
  it('displays the last updated date for each note', () => {
    renderCampaignDetail();

    const firstNote = screen
      .getByRole('heading', { name: 'Session One' })
      .closest('article');

    expect(
      within(firstNote).getByText(/last updated/i)
    ).toBeInTheDocument();
  });

  // 13. Create a note
  it('creates a note and navigates to its editor', async () => {
    const user = userEvent.setup();

    renderCampaignDetail();

    await user.type(
      screen.getByLabelText(/note title/i),
      'New Adventure'
    );

    await user.click(
      screen.getByRole('button', { name: /create note/i })
    );

    expect(
      await screen.findByRole('heading', { name: /note editor/i })
    ).toBeInTheDocument();
  });

  // 14. Trim note titles
  it('trims whitespace from a new note title', async () => {
    const user = userEvent.setup();

    renderCampaignDetail();

    await user.type(
      screen.getByLabelText(/note title/i),
      '   Dragon Encounter   '
    );

    await user.click(
      screen.getByRole('button', { name: /create note/i })
    );

    expect(
      await screen.findByRole('heading', { name: /note editor/i })
    ).toBeInTheDocument();

    const savedCampaigns = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    expect(savedCampaigns[0].notes).toHaveLength(3);
    expect(savedCampaigns[0].notes[2].title).toBe('Dragon Encounter');
  });

  // 15. Prevent empty note titles
  it('disables the create button when the note title is empty', () => {
    renderCampaignDetail();

    expect(
      screen.getByRole('button', { name: /create note/i })
    ).toBeDisabled();
  });

  // 16. Prevent whitespace-only note titles
  it('disables the create button when the title contains only whitespace', async () => {
    const user = userEvent.setup();

    renderCampaignDetail();

    await user.type(screen.getByLabelText(/note title/i), '   ');

    expect(
      screen.getByRole('button', { name: /create note/i })
    ).toBeDisabled();
  });

  // 17. Delete a note
  it('deletes a note when deletion is confirmed', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderCampaignDetail();

    const firstNote = screen
      .getByRole('heading', { name: 'Session One' })
      .closest('article');

    await user.click(
      within(firstNote).getByRole('button', { name: /delete/i })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to delete "Session One"?'
    );

    expect(
      screen.queryByRole('heading', { name: 'Session One' })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Important NPCs' })
    ).toBeInTheDocument();

    expect(screen.getByText('1 note')).toBeInTheDocument();

    confirmSpy.mockRestore();
  });

  // 18. Cancel note deletion
  it('keeps a note when deletion is cancelled', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    renderCampaignDetail();

    const firstNote = screen
      .getByRole('heading', { name: 'Session One' })
      .closest('article');

    await user.click(
      within(firstNote).getByRole('button', { name: /delete/i })
    );

    expect(
      screen.getByRole('heading', { name: 'Session One' })
    ).toBeInTheDocument();

    expect(screen.getByText('2 notes')).toBeInTheDocument();

    confirmSpy.mockRestore();
  });

  // 19. Redirect when campaign does not exist
  it('redirects to the Campaign Library when the campaign does not exist', () => {
    renderCampaignDetail(mockCampaigns, 'missing-campaign');

    expect(
      screen.getByRole('heading', { name: /campaign library/i })
    ).toBeInTheDocument();
  });

  // 20. Persist newly created notes
  it('saves newly created notes to localStorage', async () => {
    const user = userEvent.setup();

    renderCampaignDetail();

    await user.type(
      screen.getByLabelText(/note title/i),
      'Persistent Note'
    );

    await user.click(
      screen.getByRole('button', { name: /create note/i })
    );

    const savedCampaigns = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    expect(savedCampaigns[0].notes).toHaveLength(3);
    expect(savedCampaigns[0].notes[2].title).toBe('Persistent Note');
  });
});
