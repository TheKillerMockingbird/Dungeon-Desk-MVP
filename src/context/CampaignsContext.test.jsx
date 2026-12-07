
import { render, screen, act, cleanup } from '@testing-library/react';
import { CampaignsProvider, useCampaigns } from './CampaignsContext';

function TestComponent() {
  const {
    campaigns,
    createCampaign,
    deleteCampaign,
    addNote,
    updateNote,
    deleteNote,
  } = useCampaigns();

  const campaign = campaigns[0];
  const note = campaign?.notes[0];

  return (
    <div>
      <p data-testid="campaign-count">{campaigns.length}</p>
      <p data-testid="campaign-name">{campaign?.name || 'none'}</p>
      <p data-testid="note-count">{campaign?.notes.length || 0}</p>
      <p data-testid="note-title">{note?.title || 'none'}</p>
      <p data-testid="note-content">{note?.content || 'none'}</p>
      <p data-testid="note-id">{note?.id || 'none'}</p>

      <button onClick={() => createCampaign('Test Campaign')}>
        Create Campaign
      </button>

      <button onClick={() => addNote(campaign.id, 'Session 1')}>
        Add Note
      </button>

      <button
        onClick={() =>
          updateNote(campaign.id, note.id, {
            title: 'Updated Session',
            content: 'The party defeated a goblin!',
          })
        }
      >
        Update Note
      </button>

      <button
  onClick={() =>
    updateNote(campaign.id, note.id, {
      title: 'Safe Updated Title',
      id: 'changed-id',
      createdAt: 'unexpected-value',
    })
  }
>
  Update Note With Extra Properties
</button>

      <button onClick={() => deleteNote(campaign.id, note.id)}>
        Delete Note
      </button>

      <button onClick={() => deleteCampaign(campaign.id)}>
        Delete Campaign
      </button>
    </div>
  );
}

describe('CampaignsContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('starts with zero campaigns', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('0');
  });

  it('creates a campaign', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('1');
    expect(screen.getByTestId('campaign-name')).toHaveTextContent(
      'Test Campaign'
    );
  });

  it('adds a note to a campaign', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    act(() => {
      screen.getByText('Add Note').click();
    });

    expect(screen.getByTestId('note-count')).toHaveTextContent('1');
    expect(screen.getByTestId('note-title')).toHaveTextContent('Session 1');
  });

  it('updates a note', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    act(() => {
      screen.getByText('Add Note').click();
    });

    act(() => {
      screen.getByText('Update Note').click();
    });

    expect(screen.getByTestId('note-title')).toHaveTextContent(
      'Updated Session'
    );

    expect(screen.getByTestId('note-content')).toHaveTextContent(
      'The party defeated a goblin!'
    );
  });

  it('deletes a note', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    act(() => {
      screen.getByText('Add Note').click();
    });

    act(() => {
      screen.getByText('Delete Note').click();
    });

    expect(screen.getByTestId('note-count')).toHaveTextContent('0');
  });

  it('deletes a campaign', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    act(() => {
      screen.getByText('Delete Campaign').click();
    });

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('0');
  });

  it('persists campaigns in localStorage', () => {
    const { unmount } = render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    expect(localStorage.getItem('dungeon-desk-campaigns')).not.toBeNull();

    unmount();

    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('1');
    expect(screen.getByTestId('campaign-name')).toHaveTextContent(
      'Test Campaign'
    );
  });

    it('handles malformed JSON in localStorage', () => {
    localStorage.setItem(
      'dungeon-desk-campaigns',
      '{invalid json'
    );

    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('0');
  });

  it('rejects non-array data in localStorage', () => {
    localStorage.setItem(
      'dungeon-desk-campaigns',
      JSON.stringify({ name: 'Not an array' })
    );

    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('0');
  });

  it('filters out invalid campaigns and notes', () => {
    localStorage.setItem(
      'dungeon-desk-campaigns',
      JSON.stringify([
        {
          id: 'valid-campaign',
          name: 'Valid Campaign',
          createdAt: new Date().toISOString(),
          notes: [
            {
              id: 'valid-note',
              title: 'Valid Note',
              content: 'Some campaign notes',
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'invalid-note',
              title: 123,
              content: 'Invalid title',
              updatedAt: new Date().toISOString(),
            },
          ],
        },
        {
          id: 'invalid-campaign',
          name: 'Invalid Campaign',
          createdAt: new Date().toISOString(),
          notes: 'This should be an array',
        },
      ])
    );

    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    expect(screen.getByTestId('campaign-count')).toHaveTextContent('1');
    expect(screen.getByTestId('campaign-name')).toHaveTextContent(
      'Valid Campaign'
    );
    expect(screen.getByTestId('note-count')).toHaveTextContent('1');
    expect(screen.getByTestId('note-title')).toHaveTextContent('Valid Note');
  });

  it('does not allow note updates to overwrite other properties', () => {
    render(
      <CampaignsProvider>
        <TestComponent />
      </CampaignsProvider>
    );

    act(() => {
      screen.getByText('Create Campaign').click();
    });

    act(() => {
      screen.getByText('Add Note').click();
    });

    const originalNoteId = screen.getByTestId('note-id').textContent;

    act(() => {
      screen.getByText('Update Note With Extra Properties').click();
    });

    expect(screen.getByTestId('note-title')).toHaveTextContent(
      'Safe Updated Title'
    );

    expect(screen.getByTestId('note-id')).toHaveTextContent(originalNoteId);
    expect(screen.getByTestId('note-id')).not.toHaveTextContent('changed-id');
  });
});
