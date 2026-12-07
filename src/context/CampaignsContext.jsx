
import { createContext, useContext, useState, useEffect } from 'react';

const CampaignsContext = createContext(null);

function isValidNote(note) {
  return (
    note &&
    typeof note.id === 'string' &&
    note.id.trim().length > 0 &&
    typeof note.title === 'string' &&
    typeof note.content === 'string' &&
    typeof note.updatedAt === 'string'
  );
}

function isValidCampaign(campaign) {
  return (
    campaign &&
    typeof campaign.id === 'string' &&
    campaign.id.trim().length > 0 &&
    typeof campaign.name === 'string' &&
    campaign.name.trim().length > 0 &&
    typeof campaign.createdAt === 'string' &&
    Array.isArray(campaign.notes)
  );
}

function validateCampaigns(data) {
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(isValidCampaign)
    .map((campaign) => ({
      id: campaign.id,
      name: campaign.name,
      createdAt: campaign.createdAt,
      notes: campaign.notes
        .filter(isValidNote)
        .map((note) => ({
          id: note.id,
          title: note.title,
          content: note.content,
          updatedAt: note.updatedAt,
        })),
    }));
}

export function CampaignsProvider({ children }) {
  const [campaigns, setCampaigns] = useState(() => {
    try {
      const saved = localStorage.getItem('dungeon-desk-campaigns');

      if (!saved) return [];

      return validateCampaigns(JSON.parse(saved));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'dungeon-desk-campaigns',
        JSON.stringify(campaigns)
      );
    } catch (error) {
      console.error('Unable to save campaigns:', error);
    }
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
    const allowedUpdates = {};

    if (typeof updates?.title === 'string') {
      allowedUpdates.title = updates.title;
    }

    if (typeof updates?.content === 'string') {
      allowedUpdates.content = updates.content;
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return;
    }

    setCampaigns((prev) =>
      prev.map((campaign) =>
        campaign.id === campaignId
          ? {
              ...campaign,
              notes: campaign.notes.map((note) =>
                note.id === noteId
                  ? {
                      ...note,
                      ...allowedUpdates,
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
