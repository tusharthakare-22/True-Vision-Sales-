
import { Role, LeadStatus, PaymentStatus, User, Lead, Payment, Integration, Product, SocialAccount } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'SUPE00001', // Super Admin
    name: 'Super Admin',
    email: 'admin@truevisionsales.com',
    role: Role.ADMIN,
    hasSignedAgreement: true,
    agreementStatus: 'APPROVED',
    avatar: 'https://picsum.photos/id/1/200/200',
    password: 'password',
    joinedAt: '2023-01-01T00:00:00.000Z'
  },
  {
    id: 'SARA00002', // Sarah Sales
    name: 'Sarah Sales',
    email: 'sales@truevisionsales.com',
    role: Role.SALES,
    hasSignedAgreement: true,
    agreementStatus: 'APPROVED',
    avatar: 'https://picsum.photos/id/2/200/200',
    password: 'password',
    joinedAt: '2023-02-15T00:00:00.000Z'
  },
  {
    id: 'MIKE00004', // Mike Marketing
    name: 'Mike Marketing',
    email: 'mike@truevisionsales.com',
    role: Role.SALES,
    hasSignedAgreement: true,
    agreementStatus: 'APPROVED',
    avatar: 'https://picsum.photos/id/4/200/200',
    password: 'password',
    joinedAt: '2023-02-20T00:00:00.000Z'
  },
  {
    id: 'JOHN32103', // John Doe - 9876543210
    name: 'John Doe',
    email: 'user@truevisionsales.com',
    role: Role.USER,
    mobile: '9876543210',
    whatsapp: '9876543210',
    state: 'California',
    city: 'Los Angeles',
    pincode: '90001',
    hasSignedAgreement: false, // Needs to sign
    agreementStatus: 'PENDING',
    avatar: 'https://picsum.photos/id/3/200/200',
    password: 'password',
    joinedAt: '2023-03-10T00:00:00.000Z',
    documents: {
      aadhaarFront: 'https://images.unsplash.com/photo-1590859808308-3d2d9c515b1a?auto=format&fit=crop&w=400&q=80',
      aadhaarBack: 'https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&w=400&q=80'
    }
  }
];

export const MOCK_LEADS: Lead[] = [
  {
    id: 'l1',
    referrerId: 'JOHN32103',
    assignedTo: 'SARA00002',
    name: 'Interested Client A',
    mobile: '555-0101',
    whatsapp: '555-0101',
    email: 'client.a@test.com',
    status: LeadStatus.PENDING,
    createdAt: new Date().toISOString(),
    interactions: [
      {
        id: 'i_initial_call',
        type: 'call',
        date: new Date().toISOString()
      }
    ]
  },
  {
    id: 'l2',
    referrerId: 'JOHN32103',
    assignedTo: 'MIKE00004',
    name: 'Busy Client B',
    mobile: '555-0102',
    whatsapp: '555-0102',
    email: 'client.b@test.com',
    status: LeadStatus.NOT_ANSWERING,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'p1',
    userId: 'JOHN32103',
    amount: 1500,
    type: 'CREDIT',
    status: PaymentStatus.SUCCESSFUL,
    date: new Date(Date.now() - 100000000).toISOString(),
    description: 'Referral Bonus - Oct'
  }
];

export const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: 'int_1',
    type: 'google_sheets',
    name: 'True Vision Database',
    description: 'Centralized database syncing Users, Leads, and Payments to Google Sheets.',
    status: 'connected',
    lastSync: new Date().toISOString(),
    config: {
      sheetUrl: 'https://docs.google.com/spreadsheets/d/1PxYFTfgpp8AWGpjxHe575ACYdJjONYUKVO9d-u9SCdk/edit?gid=0#gid=0'
    }
  },
  {
    id: 'int_2',
    type: 'database',
    name: 'External SQL Database',
    description: 'Connect to an external MySQL or PostgreSQL database for data archiving and backups.',
    status: 'disconnected'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Classic White Tee',
    description: 'Premium cotton classic fit t-shirt for everyday wear.',
    price: 499,
    category: 'Men',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 150,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod_2',
    name: 'Denim Jacket',
    description: 'Vintage style denim jacket with warm lining.',
    price: 1299,
    category: 'Women',
    sizes: ['M', 'L'],
    stock: 45,
    image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod_3',
    name: 'Summer Floral Dress',
    description: 'Lightweight floral dress perfect for summer outings.',
    price: 899,
    category: 'Women',
    sizes: ['S', 'M', 'L'],
    stock: 12,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    status: 'Active',
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod_4',
    name: 'Slim Fit Jeans',
    description: 'Dark wash slim fit jeans with stretch fabric.',
    price: 1499,
    category: 'Men',
    sizes: ['28', '30', '32', '34'],
    stock: 80,
    image: 'https://images.unsplash.com/photo-1542272617-08f083157f5d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    status: 'Draft',
    createdAt: new Date().toISOString()
  }
];

export const MOCK_SOCIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: 'soc_1',
    platform: 'Facebook',
    handle: '@TrueVisionSales',
    profileName: 'True Vision Official',
    avatar: 'https://ui-avatars.com/api/?name=TV&background=1877F2&color=fff',
    status: 'Connected',
    followers: '12.5K',
    lastSync: new Date().toISOString()
  },
  {
    id: 'soc_2',
    platform: 'Instagram',
    handle: '@truevision_style',
    profileName: 'True Vision Style',
    avatar: 'https://ui-avatars.com/api/?name=TS&background=E4405F&color=fff',
    status: 'Connected',
    followers: '45.2K',
    lastSync: new Date(Date.now() - 3600000).toISOString()
  }
];
