import type { PartId } from '../site/content';

/* The client-area data model. One workspace per client business. */

export type Currency = 'USD' | 'UAH' | 'ILS' | 'EUR';

export interface Credentials {
  username: string;
  /** PBKDF2-SHA256 hash, base64 */
  hash: string;
  salt: string;
}

export interface Business {
  name: string;
  contact: string;
  email: string;
  phone: string;
  city: string;
  market: 'Ukraine' | 'Israel' | 'Other';
  plan: string;
}

export type ProductStatus = 'planned' | 'building' | 'review' | 'live';

export interface Product {
  id: string;
  part: PartId;
  name: string;
  address: string;
  status: ProductStatus;
  progress: number;
  phase: string;
  /** monthly figure shown on live systems, e.g. bookings or leads */
  metricLabel: string;
  metric: number[];
  uptime: number;
  lastDeploy: string;
}

export type MilestoneStatus = 'done' | 'review' | 'now' | 'next';

export interface Milestone {
  id: string;
  productId: string;
  title: string;
  body: string;
  due: string;
  status: MilestoneStatus;
  link?: string;
  /** set when the client answers a review */
  answer?: { kind: 'approved' | 'changes'; note: string; at: string };
}

export type DocStatus = 'to_sign' | 'signed' | 'ready' | 'uploaded';
export type DocKind = 'contract' | 'brief' | 'design' | 'guide' | 'report' | 'file';

export interface Doc {
  id: string;
  title: string;
  kind: DocKind;
  status: DocStatus;
  size: string;
  at: string;
  from: 'team' | 'client';
  summary: string;
  signedBy?: string;
  signedAt?: string;
  /** small client uploads are kept as data URLs */
  dataUrl?: string;
}

export type InvoiceStatus = 'due' | 'paid' | 'overdue';

export interface Invoice {
  id: string;
  number: string;
  title: string;
  items: { label: string; amount: number }[];
  issued: string;
  due: string;
  status: InvoiceStatus;
  paidAt?: string;
}

export type RequestType = 'change' | 'bug' | 'content' | 'idea';
export type RequestStatus = 'new' | 'planned' | 'progress' | 'done';

export interface ClientRequest {
  id: string;
  title: string;
  body: string;
  type: RequestType;
  urgent: boolean;
  productId: string;
  status: RequestStatus;
  at: string;
  reply?: string;
}

export interface Message {
  id: string;
  from: 'client' | 'team' | 'system';
  name: string;
  text: string;
  at: string;
  /** read by the other side */
  read: boolean;
}

export interface Meeting {
  id: string;
  at: string;
  minutes: number;
  topic: string;
  status: 'booked' | 'cancelled';
}

export interface Activity {
  id: string;
  at: string;
  kind: 'milestone' | 'doc' | 'invoice' | 'request' | 'message' | 'meeting' | 'deploy' | 'account';
  text: string;
}

export interface Workspace {
  id: string;
  demo?: boolean;
  createdAt: string;
  lang: string;
  credentials: Credentials;
  business: Business;
  team: { name: string; role: string }[];
  products: Product[];
  milestones: Milestone[];
  docs: Doc[];
  invoices: Invoice[];
  requests: ClientRequest[];
  messages: Message[];
  meetings: Meeting[];
  activity: Activity[];
  checklist: { id: string; label: string; done: boolean }[];
  settings: { currency: Currency; notifyEmail: boolean; notifyMessenger: boolean };
}

export interface Session {
  kind: 'client' | 'admin';
  workspaceId?: string;
  /** an admin looking at a client's area */
  asAdmin?: boolean;
}
