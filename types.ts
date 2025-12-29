
export enum BugStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed'
}

export enum BugPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum BugSeverity {
  TRIVIAL = 'Trivial',
  MINOR = 'Minor',
  MAJOR = 'Major',
  BLOCKER = 'Blocker'
}

export enum InvoiceStatus {
  PAID = 'Paid',
  PENDING = 'Pending',
  OVERDUE = 'Overdue',
  CANCELLED = 'Cancelled'
}

export interface AppSettings {
  smtp: {
    host: string;
    port: string;
    user: string;
    pass: string;
    fromEmail: string;
    useTls: boolean;
  };
  whatsapp: {
    phoneNumberId: string;
    accessToken: string;
    businessAccountId: string;
    defaultTemplate: string;
  };
}

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  address: string;
  gstNo: string;
  email: string;
  phone: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  createdAt: string;
}

export interface LeadAudit {
  gmbScore: number;
  seoScore: number;
  isClaimed: boolean;
  isClosed: boolean;
  hasWebsite: boolean;
  socialPresence: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
  websiteDetails: {
    hasTitle: boolean;
    hasMetaKeywords: boolean;
    hasMetaDescription: boolean;
    hasContactPages: boolean;
    hasEmails: boolean;
    hasPhones: boolean;
    hasAdPixels: boolean;
  };
  recommendations: string[];
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  website?: string;
  email?: string;
  phone?: string;
  address: string;
  rating: number;
  reviewCount: number;
  source: string;
  status: 'New' | 'Contacted' | 'Interested' | 'Converted';
  bucket: 'Cold' | 'Warm' | 'Hot' | 'Archive';
  audit?: LeadAudit;
  isSaved?: boolean;
  createdAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
}

export interface SavedCategory {
  id: string;
  name: string;
  category: string;
  location: string;
  isAutoSync: boolean;
  lastRun?: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: 'Email' | 'WhatsApp';
  status: 'Draft' | 'Running' | 'Paused' | 'Completed';
  totalLeads: number;
  sentCount: number;
  createdAt: string;
}

export interface WorkflowTask {
  id: string;
  type: 'Search' | 'Email' | 'WhatsApp' | 'Audit';
  target: string;
  status: 'Pending' | 'Success' | 'Failed';
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  lead: string;
  status: 'Active' | 'On Hold' | 'Completed';
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  gstNo?: string;
  createdAt: string;
}

export interface InvoiceItem {
  description: string;
  hsnNo?: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  id: string;
  clientId: string;
  brandId?: string;
  projectId?: string;
  items: InvoiceItem[];
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
  total: number;
  taxAmount?: number;
  logoUrl?: string; // Fallback or override
}

export interface Bug {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: BugStatus;
  priority: BugPriority;
  severity: BugSeverity;
  reporter: string;
  assignee: string | null;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
  tags: string[];
}
