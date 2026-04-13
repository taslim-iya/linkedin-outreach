import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lead, Campaign, Template, AppSettings, SequenceStep } from '../types';
import { generateId } from '../lib/utils';

interface Toast { id: string; message: string; type: 'success' | 'error' | 'info'; }

interface AppState {
  leads: Lead[];
  campaigns: Campaign[];
  templates: Template[];
  settings: AppSettings;
  toasts: Toast[];

  // Lead actions
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
  addLeads: (leads: Omit<Lead, 'id' | 'createdAt' | 'status'>[]) => void;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  bulkUpdateLeads: (ids: string[], updates: Partial<Lead>) => void;

  // Campaign actions
  addCampaign: (c: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt' | 'leadsCount' | 'connectedCount' | 'repliedCount' | 'meetingsBooked'>) => void;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  deleteCampaign: (id: string) => void;

  // Template actions
  addTemplate: (t: Omit<Template, 'id' | 'createdAt' | 'usageCount' | 'replyRate'>) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;

  // Settings
  updateSettings: (s: Partial<AppSettings>) => void;

  // Toast
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const defaultSettings: AppSettings = {
  openaiApiKey: '',
  linkedinCookie: '',
  dailyConnectionLimit: 25,
  dailyMessageLimit: 50,
  dailyInmailLimit: 10,
  workingHoursStart: '09:00',
  workingHoursEnd: '18:00',
  timezone: 'Europe/London',
  senderName: '',
  senderTitle: '',
  senderCompany: '',
  senderLinkedinUrl: '',
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      leads: [],
      campaigns: [],
      templates: [],
      settings: defaultSettings,
      toasts: [],

      addLead: (lead) => {
        const newLead: Lead = { ...lead, id: generateId(), createdAt: new Date().toISOString(), status: 'new' };
        set(s => ({ leads: [newLead, ...s.leads] }));
      },

      addLeads: (leads) => {
        const newLeads = leads.map(l => ({
          ...l, id: generateId(), createdAt: new Date().toISOString(), status: 'new' as const,
        }));
        set(s => ({ leads: [...newLeads, ...s.leads] }));
        get().addToast(`Added ${newLeads.length} leads`, 'success');
      },

      updateLead: (id, updates) => {
        set(s => ({ leads: s.leads.map(l => l.id === id ? { ...l, ...updates } : l) }));
      },

      deleteLead: (id) => {
        set(s => ({ leads: s.leads.filter(l => l.id !== id) }));
      },

      bulkUpdateLeads: (ids, updates) => {
        set(s => ({
          leads: s.leads.map(l => ids.includes(l.id) ? { ...l, ...updates } : l),
        }));
      },

      addCampaign: (c) => {
        const now = new Date().toISOString();
        const campaign: Campaign = {
          ...c, id: generateId(), createdAt: now, updatedAt: now,
          leadsCount: 0, connectedCount: 0, repliedCount: 0, meetingsBooked: 0,
        };
        set(s => ({ campaigns: [campaign, ...s.campaigns] }));
        get().addToast(`Campaign "${campaign.name}" created`, 'success');
      },

      updateCampaign: (id, updates) => {
        set(s => ({
          campaigns: s.campaigns.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c),
        }));
      },

      deleteCampaign: (id) => {
        set(s => ({ campaigns: s.campaigns.filter(c => c.id !== id) }));
      },

      addTemplate: (t) => {
        const template: Template = { ...t, id: generateId(), createdAt: new Date().toISOString(), usageCount: 0, replyRate: 0 };
        set(s => ({ templates: [template, ...s.templates] }));
        get().addToast(`Template "${template.name}" saved`, 'success');
      },

      updateTemplate: (id, updates) => {
        set(s => ({ templates: s.templates.map(t => t.id === id ? { ...t, ...updates } : t) }));
      },

      deleteTemplate: (id) => {
        set(s => ({ templates: s.templates.filter(t => t.id !== id) }));
      },

      updateSettings: (s) => {
        set(state => ({ settings: { ...state.settings, ...s } }));
      },

      addToast: (message, type = 'success') => {
        const id = generateId();
        set(s => ({ toasts: [...s.toasts, { id, message, type }] }));
        setTimeout(() => get().removeToast(id), 4000);
      },

      removeToast: (id) => {
        set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
      },
    }),
    {
      name: 'linkedin-outreach-store',
      partialize: (state) => ({
        leads: state.leads,
        campaigns: state.campaigns,
        templates: state.templates,
        settings: state.settings,
      }),
    }
  )
);
