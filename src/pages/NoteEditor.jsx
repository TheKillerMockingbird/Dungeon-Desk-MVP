
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useCampaigns } from '../context/CampaignsContext';
import styles from './NoteEditor.module.css';

function NoteEditor() {
  const { campaignId, noteId } = useParams();
  const navigate = useNavigate();

  const { campaigns, updateNote, deleteNote } = useCampaigns();

  const campaign = campaigns.find(
    (item) => item.id === campaignId
  );

  const note = campaign?.notes.find(
    (item) => item.id === noteId
  );

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState('All changes saved');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setIsDirty(false);
    }
  }, [note?.id]);

  useEffect(() => {
    if (!note || !isDirty) return;

    setSaveStatus('Saving...');

    const timeout = setTimeout(() => {
      updateNote(campaignId, noteId, {
        title,
        content,
      });

      setIsDirty(false);
      setSaveStatus('All changes saved');
    }, 600);

    return () => clearTimeout(timeout);
  }, [
    campaignId,
    noteId,
    note,
    title,
    content,
    isDirty,
    updateNote,
  ]);

  if (isDeleting) {
  return null;
}

if (!campaign || !note) {
  return <Navigate to="/campaigns" replace />;
}

  const handleDelete = () => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${note.title}"?`
  );

  if (confirmed) {
    setIsDeleting(true);
    navigate(`/campaigns/${campaignId}`);
    deleteNote(campaignId, noteId);
  }
};

  const handleTitleChange = (event) => {
    setTitle(event.target.value);
    setIsDirty(true);
  };

  const handleContentChange = (event) => {
    setContent(event.target.value);
    setIsDirty(true);
  };

  return (
    <div className={styles.page}>
      <Link
        to={`/campaigns/${campaignId}`}
        className={styles.backLink}
      >
        ← Back to {campaign.name}
      </Link>

      <header className={styles.header}>
        <div>
          <p className={styles.campaignLabel}>{campaign.name}</p>
          <h1>Note Editor</h1>
        </div>

        <span className={styles.saveStatus}>
          {saveStatus}
        </span>
      </header>

      <section className={styles.editor}>
        <div className={styles.titleSection}>
          <label htmlFor="note-title">Note Title</label>

          <input
            id="note-title"
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Give your note a title..."
            maxLength={80}
          />
        </div>

        <div className={styles.contentSection}>
          <label htmlFor="note-content">Your Notes</label>

          <textarea
            id="note-content"
            value={content}
            onChange={handleContentChange}
            placeholder="Start writing your campaign notes here..."
          />
        </div>

        <div className={styles.editorFooter}>
          <span>
            Last updated:{' '}
            {new Date(note.updatedAt).toLocaleString()}
          </span>

          <button
            type="button"
            onClick={handleDelete}
            className={styles.deleteButton}
          >
            Delete Note
          </button>
        </div>
      </section>
    </div>
  );
}

export default NoteEditor;
