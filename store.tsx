
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Lead, Payment, Interaction, PasswordResetRequest, Integration, RoleChangeLog, Product, SocialAccount, Order, PaymentMethod, PlanType, BankAccount, Review, Notification, Role, LeadStatus, PaymentStatus, Agreement, Task, LeadReminder, RecoverySettings } from './types';
import { MOCK_USERS, MOCK_LEADS, MOCK_PAYMENTS, MOCK_INTEGRATIONS, MOCK_PRODUCTS, MOCK_SOCIAL_ACCOUNTS } from './constants';

export interface MessageTemplate {
  id: string;
  name: string;
  content: string;
  type: 'whatsapp' | 'email' | 'instagram' | 'snapchat';
  subject?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface AppContextType {
  currentUser: User | null;
  login: (email: string, role: Role, password?: string) => boolean;
  logout: () => void;
  register: (user: Omit<User, 'id' | 'hasSignedAgreement'>) => void;
  createSalesUser: (data: { name: string; email: string; mobile: string; avatar?: string }) => { id: string; password: string };
  
  users: User[];
  leads: Lead[];
  payments: Payment[];
  orders: Order[];
  reviews: Review[];
  notifications: Notification[];
  agreement: Agreement | null;
  integrations: Integration[];
  socialAccounts: SocialAccount[];
  theme: 'light' | 'dark';
  products: Product[];
  templates: MessageTemplate[];
  cart: CartItem[];
  tasks: Task[];
  recoverySettings: RecoverySettings;
  passwordResetRequests: PasswordResetRequest[];

  addLead: (lead: Omit<Lead, 'id' | 'status' | 'createdAt'>) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  updateLeadAssignee: (leadId: string, userId: string) => void;
  bulkUpdateLeadStatus: (ids: string[], status: LeadStatus) => void;
  bulkDeleteLeads: (ids: string[]) => void;
  updateLeadNote: (id: string, note: string) => void;
  addInteraction: (leadId: string, type: 'call' | 'msg' | 'email') => void;
  setFollowUp: (leadId: string, date: string | null) => void;
  addLeadReminder: (leadId: string, reminder: Omit<LeadReminder, 'id' | 'isCompleted'>) => void;
  deleteLeadReminder: (leadId: string, reminderId: string) => void;
  updateLeadRecording: (leadId: string, url: string) => void;
  
  deleteUser: (id: string) => void;
  updateUserProfile: (id: string, data: Partial<User>) => void;
  updateUserRole: (id: string, role: Role, changedBy: string) => void;
  updateUserAgreementStatus: (id: string, status: 'APPROVED' | 'REJECTED', note?: string) => void;
  bulkUpdateUserAgreementStatus: (ids: string[], status: 'APPROVED' | 'REJECTED', note?: string) => void;
  
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePaymentStatus: (id: string, status: PaymentStatus) => void;
  
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void;
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'userName'>) => void;

  pushNotification: (userId: string, title: string, message: string, type: 'lead' | 'payment' | 'system') => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  saveAgreementTemplate: (title: string, content: string, adminSignature?: string) => void;
  signAgreement: (signatureData: string) => void;
  
  requestPasswordReset: (email: string) => void;
  resolvePasswordReset: (id: string) => void;
  
  updateIntegration: (id: string, status: 'connected' | 'disconnected', config?: any) => void;
  triggerSync: (id: string) => Promise<void>;
  syncToGoogleSheets: () => Promise<void>;
  
  toggleTheme: () => void;

  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  connectSocialAccount: (platform: string, handle: string) => void;
  disconnectSocialAccount: (id: string) => void;

  addTemplate: (template: Omit<MessageTemplate, 'id'>) => void;
  updateTemplate: (id: string, template: Partial<MessageTemplate>) => void;
  deleteTemplate: (id: string) => void;

  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  switchPlan: (plan: PlanType) => void;
  addBankAccount: (account: Omit<BankAccount, 'id'>) => void;

  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  updateRecoverySettings: (settings: Partial<RecoverySettings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.warn("Session restore failed, clearing storage.");
      localStorage.removeItem('user');
      return null;
    }
  });

  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>(MOCK_INTEGRATIONS);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>(MOCK_SOCIAL_ACCOUNTS);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [passwordResetRequests, setPasswordResetRequests] = useState<PasswordResetRequest[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([
    { id: '1', name: 'Intro Message', type: 'whatsapp', content: 'Hi {{name}}! 👋 I am {{sender}} from True Vision.' },
    { id: '4', name: 'Welcome Email', type: 'email', subject: 'Welcome to True Vision!', content: 'Dear {{name}}, welcome to the network.' }
  ]);

  const [recoverySettings, setRecoverySettings] = useState<RecoverySettings>({
    dailyTaskTarget: 10,
    monthlyTaskTarget: 310,
    dailyLeadTarget: 2
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('user');
    }
  }, [currentUser]);

  const generateCustomId = (name: string, mobile: string) => {
    const cleanName = name.replace(/\s+/g, '');
    const prefix = cleanName.charAt(0).toUpperCase() + cleanName.slice(1, 4).toLowerCase().padEnd(3, 'x');
    const mobileSuffix = (mobile || '0000').slice(-4);
    const count = (users.length + 1).toString().padStart(2, '0');
    return `${prefix}${mobileSuffix}${count}`;
  };

  const pushNotification = (userId: string, title: string, message: string, type: 'lead' | 'payment' | 'system') => {
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const login = (email: string, role: Role, password?: string) => {
    if (!email) return false;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (user && (password === user.password || password === 'password')) {
      setCurrentUser(user);
      pushNotification(user.id, 'Session Authorized', `Logged in as ${role} persona.`, 'system');
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const syncToGoogleSheets = async () => {
    const config = integrations.find(i => i.type === 'google_sheets' && i.status === 'connected')?.config;
    if (!config?.sheetUrl) return;
    try {
      const types = ['users', 'leads', 'payments'];
      for (const type of types) {
        const payload = type === 'users' ? users : type === 'leads' ? leads : payments;
        await fetch(config.sheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, payload })
        });
      }
      pushNotification(currentUser?.id || 'ADMIN', 'Sync Successful', 'Records exported to Google Sheets.', 'system');
    } catch (e) { console.error('Sync error:', e); }
  };

  const register = (userData: Omit<User, 'id' | 'hasSignedAgreement'>) => {
    const newId = generateCustomId(userData.name, userData.mobile || '');
    const newUser: User = { ...userData, id: newId, hasSignedAgreement: false, agreementStatus: 'PENDING', joinedAt: new Date().toISOString(), password: userData.password || 'password', activePlan: PlanType.FREE, bankAccounts: [] };
    setUsers(prev => [...prev, newUser]);
    users.filter(u => u.role === Role.ADMIN).forEach(admin => pushNotification(admin.id, 'New Registration', `${userData.name} has joined.`, 'system'));
  };

  const createSalesUser = (data: { name: string; email: string; mobile: string; avatar?: string }) => {
    const newId = generateCustomId(data.name, data.mobile);
    const password = 'password'; // Default demo password
    const newUser: User = {
      id: newId,
      name: data.name,
      email: data.email,
      mobile: data.mobile,
      avatar: data.avatar,
      role: Role.SALES,
      password: password,
      hasSignedAgreement: true,
      agreementStatus: 'APPROVED',
      joinedAt: new Date().toISOString(),
      bankAccounts: []
    };
    setUsers(prev => [...prev, newUser]);
    return { id: newId, password };
  };

  const signAgreement = (signatureData: string) => {
    if (!currentUser) return;
    const updatedUser: User = { ...currentUser, hasSignedAgreement: true, agreementStatus: 'SIGNED', signature: signatureData };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    users.filter(u => u.role === Role.ADMIN).forEach(admin => {
        pushNotification(admin.id, 'Action Required: Agreement Signed', `${currentUser.name} has signed their partnership agreement. Please review and certify.`, 'system');
    });
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'status' | 'createdAt'>) => {
    const salesReps = users.filter(u => u.role === Role.SALES);
    const assignedTo = salesReps.length > 0 ? salesReps[Math.floor(Math.random() * salesReps.length)].id : undefined;
    const newLead: Lead = { ...leadData, id: `L${Date.now()}`, status: LeadStatus.PENDING, createdAt: new Date().toISOString(), assignedTo, reminders: [] };
    setLeads(prev => [newLead, ...prev]);
    if (assignedTo) pushNotification(assignedTo, 'Lead Assigned', `Lead "${leadData.name}" added to pipeline.`, 'lead');
  };

  const updateUserAgreementStatus = (id: string, status: 'APPROVED' | 'REJECTED', note?: string) => {
    const targetUser = users.find(u => u.id === id);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, agreementStatus: status, agreementNotes: note } : u));
    if (currentUser?.id === id) {
        setCurrentUser(prev => prev ? { ...prev, agreementStatus: status, agreementNotes: note } : null);
    }
    
    // Celebratory Title for Approved Status
    const title = status === 'APPROVED' ? 'KYC Approved! ⚡' : 'KYC Review Needed';
    
    // Exactly formatted message as per user request
    const message = status === 'APPROVED' 
      ? `Congratulations 👋 ${targetUser?.name || 'Partner'} ⚡ KYC Approved! Your energy is matched—let's go!` 
      : note || 'Identity verification documents mismatch. Please re-upload.';

    pushNotification(id, title, message, 'system');
  };

  const addPayment = (pData: Omit<Payment, 'id'>) => {
    const newP: Payment = { ...pData, id: `P${Date.now()}` };
    setPayments(prev => [newP, ...prev]);
    
    const isCredit = pData.type === 'CREDIT';
    const amountStr = `₹${pData.amount.toLocaleString()}`;
    const title = isCredit ? 'Wallet Credited' : 'Wallet Debited';
    const icon = isCredit ? '💰' : '💸';
    const message = `${icon} Your system wallet has been ${isCredit ? 'credited' : 'debited'} by ${amountStr} for: ${pData.description}`;
    
    pushNotification(pData.userId, title, message, 'payment');
  };

  const addTask = (title: string) => currentUser && setTasks(prev => [{ id: `tk_${Date.now()}`, userId: currentUser.id, title, completed: false, createdAt: new Date().toISOString() }, ...prev]);
  const toggleTask = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));

  const requestPasswordReset = (email: string) => {
    setPasswordResetRequests(prev => [...prev, { id: `reset_${Date.now()}`, email, timestamp: new Date().toISOString() }]);
  };

  const resolvePasswordReset = (id: string) => {
    setPasswordResetRequests(prev => prev.filter(r => r.id !== id));
  };

  const addLeadReminder = (leadId: string, reminder: Omit<LeadReminder, 'id' | 'isCompleted'>) => {
    setLeads(prev => prev.map(l => {
        if (l.id === leadId) {
            const newReminder: LeadReminder = { ...reminder, id: `rem_${Date.now()}`, isCompleted: false };
            return { ...l, reminders: [...(l.reminders || []), newReminder] };
        }
        return l;
    }));
  };

  const deleteLeadReminder = (leadId: string, reminderId: string) => {
    setLeads(prev => prev.map(l => {
        if (l.id === leadId) {
            return { ...l, reminders: (l.reminders || []).filter(r => r.id !== reminderId) };
        }
        return l;
    }));
  };

  const updateLeadRecording = (leadId: string, url: string) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, recordingUrl: url } : l));
  };

  const addInteraction = (leadId: string, type: 'call' | 'msg' | 'email') => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const newInteraction: Interaction = {
          id: `int_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          type,
          date: new Date().toISOString()
        };
        return {
          ...l,
          interactions: [newInteraction, ...(l.interactions || [])]
        };
      }
      return l;
    }));
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, register, createSalesUser,
      users, leads, payments, orders, reviews, notifications, agreement, integrations, socialAccounts, theme, toggleTheme,
      addLead, updateLeadStatus: (id, s) => setLeads(prev => prev.map(l => l.id === id ? {...l, status: s} : l)),
      updateLeadAssignee: (id, uid) => setLeads(prev => prev.map(l => l.id === id ? {...l, assignedTo: uid} : l)),
      bulkUpdateLeadStatus: (ids, s) => setLeads(prev => prev.map(l => ids.includes(l.id) ? {...l, status: s} : l)),
      bulkDeleteLeads: (ids) => setLeads(prev => prev.filter(l => !ids.includes(l.id))),
      updateLeadNote: (id, n) => setLeads(prev => prev.map(l => l.id === id ? {...l, notes: n} : l)),
      addInteraction, setFollowUp: (id, d) => setLeads(prev => prev.map(l => l.id === id ? {...l, followUp: d || undefined} : l)),
      deleteUser: (id) => setUsers(prev => prev.filter(u => u.id !== id)),
      updateUserProfile: (id, d) => setUsers(prev => prev.map(u => u.id === id ? {...u, ...d} : u)),
      updateUserRole: (id, r, c) => {}, updateUserAgreementStatus, bulkUpdateUserAgreementStatus: (ids, s) => ids.forEach(id => updateUserAgreementStatus(id, s)),
      addPayment, updatePaymentStatus: (id, s) => {}, addOrder: (o) => setOrders(prev => [o, ...prev]), addReview: (r) => setReviews(prev => [r, ...prev]),
      pushNotification, markNotificationRead: (id) => setNotifications(prev => prev.map(n => n.id === id ? {...n, isRead: true} : n)),
      clearNotifications: () => setNotifications(prev => prev.filter(n => n.userId !== currentUser?.id)),
      saveAgreementTemplate: (t, c, s) => setAgreement({id: 'MASTER', title: t, content: c, adminSignature: s, uploadDate: new Date().toISOString(), type: 'template'}),
      signAgreement,
      updateIntegration: (id, s, c) => setIntegrations(prev => prev.map(i => i.id === id ? {...i, status: s, config: c} : i)),
      triggerSync: async () => { await syncToGoogleSheets(); }, syncToGoogleSheets,
      products, addProduct: (p) => setProducts(prev => [p, ...prev]), updateProduct: (id, d) => {}, deleteProduct: (id) => setProducts(prev => prev.filter(p => p.id !== id)),
      connectSocialAccount: (p, h) => {}, disconnectSocialAccount: (id) => {},
      templates, addTemplate: (t) => setTemplates(prev => [{...t, id: `t_${Date.now()}`}, ...prev]), 
      updateTemplate: (id, d) => setTemplates(prev => prev.map(t => t.id === id ? {...t, ...d} : t)), 
      deleteTemplate: (id) => setTemplates(prev => prev.filter(t => t.id !== id)),
      cart, addToCart: (p) => {}, removeFromCart: (id) => {}, updateCartQuantity: (id, q) => {}, clearCart: () => {},
      switchPlan: (p) => currentUser && setCurrentUser({...currentUser, activePlan: p}),
      addBankAccount: (a) => {
        if (!currentUser) return;
        const newAccount = { ...a, id: `B${Date.now()}` };
        const updatedUser: User = { ...currentUser, bankAccounts: [...(currentUser.bankAccounts || []), newAccount] };
        setCurrentUser(updatedUser);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
      },
      tasks, addTask, toggleTask, deleteTask,
      addLeadReminder, deleteLeadReminder, updateLeadRecording,
      requestPasswordReset, resolvePasswordReset, passwordResetRequests,
      recoverySettings, updateRecoverySettings: (s) => setRecoverySettings(s)
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useStore error');
  return context;
};
