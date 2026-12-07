
import { useState } from 'react';
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom';
import { useCampaigns } from '../context/CampaignsContext';
import styles from './CampaignDetail.module.css';

function CampaignDetail() {
  const navigate = useNavigate();
  const { campaignId } = useParams();
  const { campaigns, addNote, deleteNote } = useCampaigns();

  const [newNoteTitle, setNewNoteTitle] = useState('');

  const campaign = campaigns.find(
    (item) => item.id === campaignId
  );

  if (!campaign) {
    return <Navigate to="/campaigns" replace />;
  }

  const handleCreateNote = (event) => {
  event.preventDefault();

  const title = newNoteTitle.trim();

  if (!title) return;

  const noteId = addNote(campaignId, title);
  setNewNoteTitle('');

  navigate(`/campaigns/${campaignId}/notes/${noteId}`);
};

  const handleDeleteNote = (noteId, noteTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${noteTitle}"?`
    );

    if (confirmed) {
      deleteNote(campaignId, noteId);
    }
  };

  return (
    <div className={styles.page}>
      <Link to="/campaigns" className={styles.backLink}>
        ← Back to Campaign Library
      </Link>

      <header className={styles.header}>
        <h1>{campaign.name}</h1>
        <p>Your campaign notebook</p>
      </header>

      <section className={styles.createSection}>
        <h2>Create a New Note</h2>

        <form onSubmit={handleCreateNote} className={styles.createForm}>
          <label htmlFor="note-title">Note Title</label>

          <div className={styles.inputGroup}>
            <input
              id="note-title"
              type="text"
              placeholder="E.g. Session 1, NPCs, Quest Ideas..."
              value={newNoteTitle}
              onChange={(event) => setNewNoteTitle(event.target.value)}
              maxLength={80}
            />

            <button type="submit" disabled={!newNoteTitle.trim()}>
              Create Note
            </button>
          </div>
        </form>
      </section>

      <section className={styles.notesSection}>
        <div className={styles.sectionHeader}>
          <h2>Campaign Notes</h2>
          <span>
            {campaign.notes.length}{' '}
            {campaign.notes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>

        {campaign.notes.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>Your notebook is empty</h3>
            <p>
              Create your first note to start recording your
              campaign's adventures, characters, and discoveries.
            </p>
          </div>
        ) : (
          <div className={styles.notesList}>
            {campaign.notes.map((note) => (
              <article key={note.id} className={styles.noteCard}>
                <div className={styles.noteInfo}>
                  <h3>{note.title}</h3>
                  <p>
                    Last updated{' '}
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className={styles.noteActions}>
                  <Link
                    to={`/campaigns/${campaignId}/notes/${note.id}`}
                    className={styles.openButton}
                  >
                    Open Note
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteNote(note.id, note.title)
                    }
                    className={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CampaignDetail;
