export enum LeadStatus {
  NEW = 'New',
  CONTACTED = 'Contacted',
  QUALIFIED = 'Qualified',
  CONVERTED = 'Converted',
  LOST = 'Lost'
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  website?: string;
  email?: string;
  status: LeadStatus;
  notes?: string;
  industry?: string;
  painPoints?: string[];
  lastInteraction?: string;
  score?: number; // 0-100
}

export interface DiscoveryResult {
  companyName: string;
  website: string;
  description: string;
}

export type ViewState = 'dashboard' | 'discovery' | 'leads';