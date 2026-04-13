export type LeadStatus = 'new' | 'connected' | 'messaged' | 'replied' | 'meeting' | 'converted' | 'not_interested';
export type CampaignStatus = 'active' | 'paused' | 'completed' | 'draft';
export type SequenceStepType = 'connection_request' | 'message' | 'follow_up' | 'inmail';

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  company: string;
  title: string;
  location: string;
  linkedinUrl: string;
  email: string;
  phone: string;
  industry: string;
  connectionDegree: '1st' | '2nd' | '3rd' | 'Out of Network';
  status: LeadStatus;
  tags: string[];
  notes: string;
  campaignId: string;
  lastContactedAt: string;
  repliedAt: string;
  createdAt: string;
}

export interface SequenceStep {
  id: string;
  order: number;
  type: SequenceStepType;
  delayDays: number;
  subject: string;
  message: string;
  isActive: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  status: CampaignStatus;
  targetAudience: string;
  industry: string;
  sequence: SequenceStep[];
  dailyLimit: number;
  leadsCount: number;
  connectedCount: number;
  repliedCount: number;
  meetingsBooked: number;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  type: SequenceStepType;
  subject: string;
  body: string;
  variables: string[];
  usageCount: number;
  replyRate: number;
  createdAt: string;
}

export interface Analytics {
  totalLeads: number;
  totalConnections: number;
  totalReplies: number;
  totalMeetings: number;
  connectionRate: number;
  replyRate: number;
  meetingRate: number;
}

export interface AppSettings {
  openaiApiKey: string;
  linkedinCookie: string;
  dailyConnectionLimit: number;
  dailyMessageLimit: number;
  dailyInmailLimit: number;
  workingHoursStart: string;
  workingHoursEnd: string;
  timezone: string;
  senderName: string;
  senderTitle: string;
  senderCompany: string;
  senderLinkedinUrl: string;
}
