
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampaigns } from '../context/CampaignsContext';
import styles from './Campaigns.module.css';

function Campaigns() {
  const { campaigns, createCampaign, deleteCampaign } = useCampaigns();
  const [campaignName, setCampaignName] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = campaignName.trim();

    if (!trimmedName) return;

    createCampaign(trimmedName);
    setCampaignName('');
  };

  const handleDelete = (campaignId, campaignName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${campaignName}" and all its notes?`
    );

    if (confirmed) {
      deleteCampaign(campaignId);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Campaign Library</h1>
        <p>
          Keep your adventures organized, one campaign at a time.
        </p>
      </header>

      <section className={styles.createSection}>
        <h2>Create a New Campaign</h2>

        <form onSubmit={handleSubmit} className={styles.createForm}>
          <label htmlFor="campaign-name">Campaign Name</label>

          <div className={styles.inputGroup}>
            <input
              id="campaign-name"
              type="text"
              placeholder="Enter your campaign name..."
              value={campaignName}
              onChange={(event) => setCampaignName(event.target.value)}
              maxLength={60}
            />

            <button type="submit" disabled={!campaignName.trim()}>
              Create Campaign
            </button>
          </div>
        </form>
      </section>

      <section className={styles.campaignSection}>
        <div className={styles.sectionHeader}>
          <h2>Your Campaigns</h2>
          <span>{campaigns.length} total</span>
        </div>

        {campaigns.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No campaigns yet</h3>
            <p>
              Your next great adventure starts here. Create a campaign
              above to get started!
            </p>
          </div>
        ) : (
          <div className={styles.campaignGrid}>
            {campaigns.map((campaign) => (
              <article key={campaign.id} className={styles.campaignCard}>
                <div className={styles.cardContent}>
                  <h3>{campaign.name}</h3>

                  <p>
                    {campaign.notes.length}{' '}
                    {campaign.notes.length === 1 ? 'note' : 'notes'}
                  </p>

                  <span className={styles.createdDate}>
                    Created{' '}
                    {new Date(campaign.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className={styles.cardActions}>
                  <Link
                    to={`/campaigns/${campaign.id}`}
                    className={styles.openButton}
                  >
                    Open Notebook
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(campaign.id, campaign.name)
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

export default Campaigns;
