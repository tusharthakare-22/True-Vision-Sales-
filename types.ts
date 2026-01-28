export enum Role {
  ADMIN = 'ADMIN',
  SALES = 'SALES',
  USER = 'USER'
}

export enum LeadStatus {
  PENDING = 'Pending',
  CONTACTED = 'Contacted',
  SUCCESSFUL = 'Successful',
  NOT_ANSWERING = 'Not Answering',
  NOT_INTERESTED = 'Not Interested'
}

export enum PaymentStatus {
  PENDING = 'Pending',
  SUCCESSFUL = 'Successful',
  POSTPONED = 'Postponed'
}

export enum PaymentMethod {
  COD = 'Cash on Delivery',
  UPI = 'UPI',
  NETBANKING = 'Netbanking'
}

export enum PlanType {
  FREE = 'FREE',
  PREPAID = 'PREPAID'
}

export interface RecoverySettings {
  dailyTaskTarget: number;
  monthlyTaskTarget: number;
  dailyLeadTarget: number;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifsc: string;
  isPrimary: boolean;
}

export interface RoleChangeLog {
  id: string;
  userId: string;
  previousRole: Role;
  newRole: Role;
  changedBy: string;
  timestamp: string;
}

export interface UserDocuments {
  aadhaarFront?: string;
  aadhaarBack?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  mobile?: string;
  whatsapp?: string;
  address?: string;
  state?: string;
  city?: string;
  pincode?: string;
  hasSignedAgreement: boolean;
  agreementStatus?: 'PENDING' | 'SIGNED' | 'APPROVED' | 'REJECTED';
  agreementNotes?: string;
  signature?: string;
  documents?: UserDocuments;
  avatar?: string;
  password?: string;
  joinedAt?: string;
  activePlan?: PlanType;
  bankAccounts?: BankAccount[];
}

export interface Interaction {
  id: string;
  type: 'call' | 'msg' | 'email';
  date: string;
}

export interface LeadReminder {
  id: string;
  type: 'whatsapp' | 'email';
  scheduledDate: string;
  templateId: string;
  statusCondition: LeadStatus;
  isCompleted: boolean;
}

export interface Lead {
  id: string;
  referrerId: string;
  assignedTo?: string;
  name: string;
  mobile: string;
  whatsapp: string;
  email: string;
  instagram?: string;
  snapchat?: string;
  status: LeadStatus;
  createdAt: string;
  notes?: string;
  interactions?: Interaction[];
  followUp?: string;
  convertedAt?: string;
  reminders?: LeadReminder[];
  recordingUrl?: string;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  status: PaymentStatus;
  date: string;
  description: string;
}

export interface Order {
  id: string;
  userId: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  shippingDetails: {
    name: string;
    email: string;
    mobile: string;
    whatsapp: string;
    address: string;
  };
  paymentMethod: PaymentMethod;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED';
  createdAt: string;
  referralId?: string;
}

export interface Agreement {
  id: string;
  type: 'file' | 'template';
  title: string;
  content?: string;
  fileName?: string;
  uploadDate: string;
  url?: string;
  adminSignature?: string;
}

export interface PasswordResetRequest {
  id: string;
  email: string;
  timestamp: string;
}

export interface Integration {
  id: string;
  type: 'google_sheets' | 'database';
  name: string;
  description: string;
  status: 'connected' | 'disconnected';
  lastSync?: string;
  config?: {
    sheetUrl?: string;
    connectionString?: string;
  };
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  colors?: string[];
  category: 'Men' | 'Women' | 'Kids' | 'Accessories';
  sizes: string[];
  stock: number;
  image: string;
  images?: string[];
  status: 'Active' | 'Draft';
  createdAt: string;
}

export interface SocialAccount {
  id: string;
  platform: 'Facebook' | 'Instagram' | 'Twitter' | 'LinkedIn' | 'YouTube' | 'WhatsApp' | 'TikTok' | 'Pinterest' | 'Snapchat' | 'Telegram' | 'Reddit' | 'Gmail';
  handle: string;
  profileName: string;
  avatar: string;
  status: 'Connected' | 'Error' | 'Expired';
  followers: string;
  lastSync: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'lead' | 'payment' | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  createdAt: string;
}