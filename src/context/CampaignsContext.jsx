
import { createContext, useContext, useState, useEffect } from 'react';

const CampaignsContext = createContext(null);

export function CampaignsProvider({ children }) {
  const [campaigns, setCampaigns] = useState(() => {
    try {
      const saved = localStorage.getItem('dungeon-desk-campaigns');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      'dungeon-desk-campaigns',
      JSON.stringify(campaigns)
    );
  }, [campaigns]);

  const createCampaign = (name) => {
    const newCampaign = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdAt: new Date().toISOString(),
      notes: [],
    };

    setCampaigns((prev) => [...prev, newCampaign]);
    return newCampaign.id;
  };

  const deleteCampaign = (campaignId) => {
    setCampaigns((prev) =>
      prev.filter((campaign) => campaign.id !== campaignId)
    );
  };

  const addNote = (campaignId, title = 'Untitled Note') => {
    const newNote = {
      id: crypto.randomUUID(),
      title: title.trim() || 'Untitled Note',
      content: '',
      updatedAt: new Date().toISOString(),
    };

    setCampaigns((prev) =>
      prev.map((campaign) =>
        campaign.id === campaignId
          ? { ...campaign, notes: [...campaign.notes, newNote] }
          : campaign
      )
    );

    return newNote.id;
  };

  const updateNote = (campaignId, noteId, updates) => {
    setCampaigns((prev) =>
      prev.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              notes: campaign.notes.map((note) =>
                note.id === noteId
                  ? {
                      ...note,
                      ...updates,
                      updatedAt: new Date().toISOString(),
                    }
                  : note
              ),
            }
          : campaign
      )
    );
  };

  const deleteNote = (campaignId, noteId) => {
    setCampaigns((prev) =>
      prev.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              notes: campaign.notes.filter(
                (note) => note.id !== noteId
              ),
            }
          : campaign
      )
    );
  };

  const value = {
    campaigns,
    createCampaign,
    deleteCampaign,
    addNote,
    updateNote,
    deleteNote,
  };

  return (
    <CampaignsContext.Provider value={value}>
      {children}
    </CampaignsContext.Provider>
  );
}

export function useCampaigns() {
  const context = useContext(CampaignsContext);

  if (!context) {
    throw new Error(
      'useCampaigns must be used within a CampaignsProvider'
    );
  }

  return context;
}
