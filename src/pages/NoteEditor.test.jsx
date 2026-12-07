
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CampaignsProvider } from '../context/CampaignsContext';
import NoteEditor from './NoteEditor';

const STORAGE_KEY = 'dungeon-desk-campaigns';

const mockCampaigns = [
  {
    id: 'campaign-1',
    name: "The Dragon's Lair",
    createdAt: '2026-01-01T12:00:00.000Z',
    notes: [
      {
        id: 'note-1',
        title: 'Session One',
        content: 'The party entered the dungeon.',
        updatedAt: '2026-01-02T12:00:00.000Z',
      },
    ],
  },
];

function renderNoteEditor({
  campaigns = mockCampaigns,
  initialPath = '/campaigns/campaign-1/notes/note-1',
} = {}) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <CampaignsProvider>
        <Routes>
          <Route
            path="/campaigns"
            element={<h1>Campaign Library</h1>}
          />
          <Route
            path="/campaigns/:campaignId"
            element={<h1>Campaign Notebook</h1>}
          />
          <Route
            path="/campaigns/:campaignId/notes/:noteId"
            element={<NoteEditor />}
          />
        </Routes>
      </CampaignsProvider>
    </MemoryRouter>
  );
}

function getStoredCampaigns() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY));
}

describe('NoteEditor', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the Note Editor heading', () => {
    renderNoteEditor();

    expect(
      screen.getByRole('heading', { name: 'Note Editor' })
    ).toBeInTheDocument();
  });

  it('displays the campaign name', () => {
    renderNoteEditor();

    expect(
      screen.getByText("The Dragon's Lair")
    ).toBeInTheDocument();
  });

  it('loads the existing note title', () => {
    renderNoteEditor();

    expect(
      screen.getByLabelText('Note Title')
    ).toHaveValue('Session One');
  });

  it('loads the existing note content', () => {
    renderNoteEditor();

    expect(
      screen.getByLabelText('Your Notes')
    ).toHaveValue('The party entered the dungeon.');
  });

  it('renders the correct input placeholders', () => {
    renderNoteEditor();

    expect(
      screen.getByPlaceholderText('Give your note a title...')
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(
        'Start writing your campaign notes here...'
      )
    ).toBeInTheDocument();
  });

  it('displays the initial save status', () => {
    renderNoteEditor();

    expect(
      screen.getByText('All changes saved')
    ).toBeInTheDocument();
  });

  it('displays the note last updated date', () => {
    renderNoteEditor();

    expect(
      screen.getByText(/Last updated:/)
    ).toBeInTheDocument();
  });

  it('renders a link back to the campaign notebook', () => {
    renderNoteEditor();

    expect(
      screen.getByRole('link', {
        name: "← Back to The Dragon's Lair",
      })
    ).toHaveAttribute('href', '/campaigns/campaign-1');
  });

  it('navigates back to the campaign notebook', async () => {
    renderNoteEditor();

    fireEvent.click(
      screen.getByRole('link', {
        name: "← Back to The Dragon's Lair",
      })
    );

    expect(
      screen.getByRole('heading', { name: 'Campaign Notebook' })
    ).toBeInTheDocument();
  });

  it('shows the Saving status when the title is edited', () => {
    renderNoteEditor();

    fireEvent.change(screen.getByLabelText('Note Title'), {
      target: { value: 'Updated Session One' },
    });

    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('shows the Saving status when the content is edited', () => {
    renderNoteEditor();

    fireEvent.change(screen.getByLabelText('Your Notes'), {
      target: { value: 'The party found a secret passage.' },
    });

    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('saves title and content after 600 milliseconds', () => {
    vi.useFakeTimers();

    renderNoteEditor();

    fireEvent.change(screen.getByLabelText('Note Title'), {
      target: { value: 'Updated Session One' },
    });

    fireEvent.change(screen.getByLabelText('Your Notes'), {
      target: { value: 'The party found a secret passage.' },
    });

    expect(screen.getByText('Saving...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    const savedNote = getStoredCampaigns()[0].notes[0];

    expect(savedNote.title).toBe('Updated Session One');
    expect(savedNote.content).toBe(
      'The party found a secret passage.'
    );

    expect(
      screen.getByText('All changes saved')
    ).toBeInTheDocument();
  });

  it('does not save before the 600 millisecond delay', () => {
    vi.useFakeTimers();

    renderNoteEditor();

    fireEvent.change(screen.getByLabelText('Your Notes'), {
      target: { value: 'New note content' },
    });

    act(() => {
      vi.advanceTimersByTime(599);
    });

    expect(getStoredCampaigns()[0].notes[0].content).toBe(
      'The party entered the dungeon.'
    );

    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('resets the save timer when the user continues typing', () => {
    vi.useFakeTimers();

    renderNoteEditor();

    const contentInput = screen.getByLabelText('Your Notes');

    fireEvent.change(contentInput, {
      target: { value: 'First edit' },
    });

    act(() => {
      vi.advanceTimersByTime(400);
    });

    fireEvent.change(contentInput, {
      target: { value: 'Second edit' },
    });

    act(() => {
      vi.advanceTimersByTime(599);
    });

    expect(getStoredCampaigns()[0].notes[0].content).toBe(
      'The party entered the dungeon.'
    );

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(getStoredCampaigns()[0].notes[0].content).toBe(
      'Second edit'
    );
  });

  it('limits the note title input to 80 characters', () => {
    renderNoteEditor();

    expect(screen.getByLabelText('Note Title')).toHaveAttribute(
      'maxLength',
      '80'
    );
  });

  it('does not delete the note when deletion is cancelled', () => {
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    renderNoteEditor();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Note' })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to delete "Session One"?'
    );

    expect(screen.getByRole('heading', { name: 'Note Editor' }))
      .toBeInTheDocument();

    expect(getStoredCampaigns()[0].notes).toHaveLength(1);
  });

  it('deletes the note and returns to the campaign notebook when confirmed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderNoteEditor();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Note' })
    );

    expect(
      screen.getByRole('heading', { name: 'Campaign Notebook' })
    ).toBeInTheDocument();

    expect(getStoredCampaigns()[0].notes).toHaveLength(0);
  });

  it('redirects to the campaign library when the campaign does not exist', () => {
    renderNoteEditor({
      campaigns: [],
    });

    expect(
      screen.getByRole('heading', { name: 'Campaign Library' })
    ).toBeInTheDocument();
  });

  it('redirects to the campaign library when the note does not exist', () => {
    renderNoteEditor({
      initialPath: '/campaigns/campaign-1/notes/missing-note',
    });

    expect(
      screen.getByRole('heading', { name: 'Campaign Library' })
    ).toBeInTheDocument();
  });
});
