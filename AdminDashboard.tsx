
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useStore } from '../store';
import { Role, PaymentStatus, User, Integration, LeadStatus, Product, SocialAccount, Lead, BankAccount, RecoverySettings } from '../types';
import { 
  Users, User as UserIcon, DollarSign, Upload, Trash2, CheckCircle, 
  AlertCircle, Clock, Edit2, Save, X, Search, Shield, Key, Lock, RefreshCcw, Camera,
  FileSpreadsheet, Database, Link2, RefreshCw, Check, FileUp, UserPlus, Copy, Briefcase, Phone, MessageCircle, Mail, ArrowDownLeft, ArrowUpRight, Filter, History, ChevronDown, ChevronUp, Layers, StickyNote, FileText, PenTool, BarChart3, TrendingUp, PieChart as PieIcon, Eye,
  ShoppingBag, Package, Plus, Calendar, MoreHorizontal, Share2, Globe, Facebook, Instagram, Twitter, Linkedin, Youtube, Plug,
  Ghost, Video, ImageIcon, MessageSquare, Send, XCircle, MonitorPlay, ShoppingCart, CreditCard, Zap, Download, AlarmClockCheck, Target, Eraser, Info, Tag, ExternalLink, FileCheck, Square, CheckSquare, File as FileIcon, Smartphone, ArrowRight, Palette, Image as ImageIconLucide, ChevronLeft, ChevronRight, FileDown, Link as LinkIcon, Landmark, Wallet, ShieldAlert, Settings2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import { jsPDF } from "jspdf";

// Razorpay SDK declaration
declare const Razorpay: any;

const ProductSlideshow = ({ images, autoPlay = true }: { images: string[], autoPlay?: boolean }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || !images || images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3500); 
    return () => clearInterval(interval);
  }, [autoPlay, images]);

  if (!images || images.length === 0) return <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400"><ImageIconLucide className="w-8 h-8" /></div>;

  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="relative w-full h-full group overflow-hidden rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-inner">
      <img 
        key={currentIndex} 
        src={images[currentIndex]} 
        className="w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-110 animate-fadeIn" 
        alt="Product Visual" 
      />
      
      {images.length > 1 && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/40 z-20">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/40 z-20">
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {images.map((_, i) => (
              <button 
                key={i} 
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                className={`h-1 rounded-full transition-all duration-300 ${i === currentIndex ? 'w-5 bg-white shadow-sm' : 'w-1 bg-white/40 hover:bg-white/60'}`} 
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const AdminDashboard = () => {
  const { 
    currentUser, users, leads, payments, orders, passwordResetRequests, resolvePasswordReset, deleteUser, updateUserProfile, updateUserRole, updateUserAgreementStatus, bulkUpdateUserAgreementStatus, addPayment,
    saveAgreementTemplate, agreement, integrations, updateIntegration, triggerSync, 
    products, addProduct, deleteProduct, updateProduct, socialAccounts, disconnectSocialAccount, connectSocialAccount, createSalesUser, templates,
    tasks, recoverySettings, updateRecoverySettings
  } = useStore();
  
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'sales' | 'leads' | 'payments' | 'products' | 'settings' | 'integrations' | 'social' | 'agreements' | 'security' | 'recovery'>('analytics');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isProcessingPayout, setIsProcessingPayout] = useState(false);
  const [isRazorpayConnected, setIsRazorpayConnected] = useState(false);
  
  // User Editing State
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Recovery Settings Editing
  const [isEditingRecovery, setIsEditingRecovery] = useState(false);
  const [recoveryForm, setRecoveryForm] = useState<RecoverySettings>({...recoverySettings});

  // Payment Link State
  const [isPayLinkModalOpen, setIsPayLinkModalOpen] = useState(false);
  const [selectedUserForLink, setSelectedUserForLink] = useState<User | null>(null);
  const [payLinkAmount, setPayLinkAmount] = useState('');
  const [payLinkInvoice, setPayLinkInvoice] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');

  // Sales Member Creation State
  const [isCreateSalesModalOpen, setIsCreateSalesModalOpen] = useState(false);
  const [newSalesData, setNewSalesData] = useState({ name: '', email: '', mobile: '' });
  const [lastCreatedSalesMember, setLastCreatedSalesMember] = useState<{id: string, password: string} | null>(null);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    discountPrice: 0,
    colors: [],
    sizes: [],
    category: 'Men' as any,
    stock: 0,
    image: '',
    images: [],
    status: 'Active' as any
  });
  const [colorInput, setColorInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');

  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [socialForm, setSocialForm] = useState({
    platform: 'Instagram' as any,
    handle: ''
  });

  const [reviewAgreementUser, setReviewAgreementUser] = useState<User | null>(null);
  const [agreementNote, setAgreementNote] = useState('');

  // Agreement State
  const [templateTitle, setTemplateTitle] = useState(agreement?.title || '');
  const [templateContent, setTemplateContent] = useState(agreement?.content || '');
  
  // Admin Signature Pad State
  const adminCanvasRef = useRef<HTMLCanvasElement>(null);
  const adminLastPoint = useRef<{ x: number; y: number } | null>(null);
  const [isAdminDrawing, setIsAdminDrawing] = useState(false);

  // Payment Form State
  const [selectedUserId, setSelectedUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentType, setPaymentType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [paymentDescription, setPaymentDescription] = useState('');

  // Get current selected user for financial details
  const activeSelectedUser = useMemo(() => {
    return users.find(u => u.id === selectedUserId);
  }, [selectedUserId, users]);

  const activeUserBalance = useMemo(() => {
    if (!selectedUserId) return 0;
    const userPayments = payments.filter(p => p.userId === selectedUserId && p.status === PaymentStatus.SUCCESSFUL);
    const credits = userPayments.filter(p => p.type === 'CREDIT').reduce((acc, curr) => acc + curr.amount, 0);
    const debits = userPayments.filter(p => p.type === 'DEBIT').reduce((acc, curr) => acc + curr.amount, 0);
    return credits - debits;
  }, [selectedUserId, payments]);

  // Recovery Logic for Admin
  const recoveryUsers = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return users.filter(u => u.role === Role.USER).map(user => {
      const userTasks = tasks.filter(t => t.userId === user.id && t.completed);
      const dailyTasks = userTasks.filter(t => new Date(t.createdAt) >= startOfToday).length;
      const monthlyTasks = userTasks.filter(t => new Date(t.createdAt) >= startOfMonth).length;

      const userLeads = leads.filter(l => l.referrerId === user.id);
      const dailyLeads = userLeads.filter(l => new Date(l.createdAt) >= startOfToday).length;
      const monthlyLeads = userLeads.filter(l => new Date(l.createdAt) >= startOfMonth).length;
      const successfulLeads = userLeads.filter(l => l.status === LeadStatus.SUCCESSFUL).length;

      const isLowPerforming = dailyTasks < recoverySettings.dailyTaskTarget || monthlyTasks < recoverySettings.monthlyTaskTarget || dailyLeads < recoverySettings.dailyLeadTarget;
      
      return {
        ...user,
        dailyTasks,
        monthlyTasks,
        dailyLeads,
        monthlyLeads,
        successfulLeads,
        isLowPerforming
      };
    }).filter(u => u.isLowPerforming);
  }, [users, tasks, leads, recoverySettings]);

  const handleConnectRazorpay = () => {
    const key = prompt("Enter Razorpay Merchant ID (Demo: MID12345):");
    if (key) {
      setIsRazorpayConnected(true);
      alert("Razorpay Account Connected Successfully! Settlement Gateway is now Online.");
    }
  };

  // Handle Razorpay Payout (Simulation for Admin dashboard)
  const handleGatewayPayout = (user: User, account: BankAccount) => {
    if (!isRazorpayConnected) {
      alert("Error: Gateway Offline. Please connect your Razorpay account first.");
      return;
    }

    const payoutAmount = prompt(`Enter digital settlement amount for ${user.name}:`, activeUserBalance > 0 ? activeUserBalance.toString() : "0");
    if (!payoutAmount || Number(payoutAmount) <= 0) return;

    setIsProcessingPayout(true);

    const options = {
      key: "rzp_test_ADMIN_KEY", // Demo key for admin simulation
      amount: Number(payoutAmount) * 100, 
      currency: "INR",
      name: "True Vision Admin",
      description: `Settlement payout to ${account.bankName} (A/C: ${account.accountNumber})`,
      handler: function (response: any) {
        addPayment({
          userId: user.id,
          amount: Number(payoutAmount),
          type: 'DEBIT',
          status: PaymentStatus.SUCCESSFUL,
          date: new Date().toISOString(),
          description: `Digital Gateway Settlement: ${account.bankName} (Ref: ${response.razorpay_payment_id})`
        });
        alert(`Payout settled successfully via Gateway! Ref ID: ${response.razorpay_payment_id}`);
        setIsProcessingPayout(false);
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.mobile
      },
      theme: { color: "#4f46e5" }
    };

    try {
      const rzp = new Razorpay(options);
      rzp.open();
    } catch (e) {
      alert("Razorpay SDK not loaded. Ensure you are connected to the internet.");
      setIsProcessingPayout(false);
    }
  };

  // Stats for Analytics
  const totalUsers = users.length;
  const activeSales = users.filter(u => u.role === Role.SALES).length;
  const totalLeads = leads.length;
  const successfulLeads = leads.filter(l => l.status === LeadStatus.SUCCESSFUL).length;
  const conversionRate = totalLeads > 0 ? ((successfulLeads / totalLeads) * 100).toFixed(1) : '0.0';
  const totalRevenue = payments.filter(p => p.type === 'CREDIT' && p.status === PaymentStatus.SUCCESSFUL).reduce((acc, curr) => acc + curr.amount, 0);

  const leadStatusData = Object.values(LeadStatus).map(status => ({
    name: status,
    value: leads.filter(l => l.status === status).length
  }));

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#94a3b8'];

  const userTrendsData = [
    { name: 'Jan', users: 4 },
    { name: 'Feb', users: 7 },
    { name: 'Mar', users: totalUsers },
  ];

  const handleWelcomeEmail = (user: User) => {
    const template = templates.find(t => t.id === '4'); // Welcome Email blueprint
    if (!template || !user.email) {
      alert("Template or user email not found.");
      return;
    }
    
    const content = template.content
        .replace(/{{name}}/g, user.name)
        .replace(/{{sender}}/g, currentUser?.name || 'Admin');
    
    const subject = (template.subject || 'Welcome to True Vision!').replace(/{{name}}/g, user.name);
    
    const mailto = `mailto:${user.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(content)}`;
    window.open(mailto);
    alert(`Email preparation triggered for ${user.name}`);
  };

  const handleOpenPayLink = (user: User) => {
    const userOrders = orders.filter(o => o.userId === user.id && o.status === 'PENDING');
    const totalPending = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    
    setSelectedUserForLink(user);
    setPayLinkAmount(totalPending.toString());
    setPayLinkInvoice(`INV-${Date.now().toString().slice(-6)}`);
    setGeneratedLink('');
    setIsPayLinkModalOpen(true);
  };

  const generatePaymentLink = () => {
    if (!selectedUserForLink) return;
    const link = `https://truevisionsales.com/pay?uid=${selectedUserForLink.id}&amt=${payLinkAmount}&ref=${payLinkInvoice}`;
    setGeneratedLink(link);
  };

  const handleDownloadUserAgreement = (user: User) => {
      if (!agreement) {
          alert("Master Agreement template is not configured. Please build one in the Builder tab.");
          return;
      }

      const doc = new jsPDF();
      const isApproved = user.agreementStatus === 'APPROVED';
      const hasSignature = !!user.signature && user.signature.length > 100;
      
      // Header Style
      doc.setFontSize(22);
      doc.setTextColor(isApproved ? 79 : 100, isApproved ? 70 : 100, isApproved ? 229 : 100); 
      doc.text("TRUE VISION SALES", 105, 25, { align: 'center' });
      
      doc.setFontSize(14);
      doc.setTextColor(31, 41, 55); 
      const docTitle = isApproved ? agreement.title.toUpperCase() : `DRAFT: ${agreement.title.toUpperCase()}`;
      doc.text(docTitle, 105, 35, { align: 'center' });

      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128); 
      doc.text(`Document Reference: ${agreement.id}`, 20, 45);
      doc.text(`Generated Date: ${new Date().toLocaleString()}`, 20, 50);
      doc.text(`Partner ID: ${user.id}`, 20, 55);
      
      doc.setDrawColor(229, 231, 235);
      doc.line(20, 60, 190, 60);

      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      const rawContent = agreement.content?.replace(/{{USER_NAME}}/g, user.name) || "Partnership terms and conditions...";
      const splitContent = doc.splitTextToSize(rawContent, 170);
      
      let currentY = 70;
      const lineHeight = 6;
      const pageHeight = doc.internal.pageSize.height;

      // Render main content with multi-page support
      splitContent.forEach((line: string) => {
          if (currentY > pageHeight - 30) {
              doc.addPage();
              currentY = 25;
          }
          doc.text(line, 20, currentY);
          currentY += lineHeight;
      });

      // Page break for signatures if needed
      if (currentY > pageHeight - 70) {
          doc.addPage();
          currentY = 25;
      } else {
          currentY += 15;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      
      doc.text("FOR TRUE VISION SALES", 20, currentY);
      if (agreement.adminSignature && agreement.adminSignature.length > 100) {
          doc.addImage(agreement.adminSignature, 'PNG', 20, currentY + 5, 50, 20);
      } else {
          doc.setFont('helvetica', 'italic');
          doc.setTextColor(150, 150, 150);
          doc.text("(Digital System Seal Active)", 20, currentY + 15);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(0, 0, 0);
      }
      doc.setFontSize(8);
      doc.text("Authorized Signatory", 20, currentY + 30);

      doc.setFontSize(10);
      doc.text("FOR PARTNER / REFERRER", 120, currentY);
      
      // NAME FIRST (consistency check)
      doc.setFontSize(9);
      doc.text(user.name, 120, currentY + 8);
      
      // SIGNATURE BELOW NAME
      if (hasSignature) {
          try {
              doc.addImage(user.signature!, 'PNG', 120, currentY + 12, 50, 20);
          } catch (e) {
              doc.setFont('helvetica', 'italic');
              doc.text("[Invalid Signature Data]", 120, currentY + 15);
          }
      } else {
          doc.setFont('helvetica', 'italic');
          doc.setTextColor(200, 50, 50);
          doc.text("(NOT SIGNED BY PARTNER)", 120, currentY + 15);
          doc.setTextColor(0, 0, 0);
      }

      doc.setFontSize(8);
      doc.text(`ID: ${user.id}`, 120, currentY + 35);
      doc.text(`Status: ${user.agreementStatus || 'PENDING'}`, 120, currentY + 40);

      const fileName = isApproved ? `Certified_Agreement_${user.id}.pdf` : `Draft_Agreement_${user.id}.pdf`;
      doc.save(fileName);
  };

  const getCoordinates = (event: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement | null) => {
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in event) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = (event as React.MouseEvent).clientX;
      clientY = (event as React.MouseEvent).clientY;
    }
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent, canvasRef: React.RefObject<HTMLCanvasElement>, setIsDrawing: (v: boolean) => void, lastPointRef: React.MutableRefObject<{ x: number; y: number } | null>) => {
    e.preventDefault();
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const point = getCoordinates(e, canvas);
    if (ctx) {
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        lastPointRef.current = point;
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent, canvasRef: React.RefObject<HTMLCanvasElement>, isDrawing: boolean, lastPointRef: React.MutableRefObject<{ x: number; y: number } | null>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const point = getCoordinates(e, canvas);
    if (ctx && lastPointRef.current) {
        const midPoint = {
            x: (lastPointRef.current.x + point.x) / 2,
            y: (lastPointRef.current.y + point.y) / 2
        };
        ctx.quadraticCurveTo(lastPointRef.current.x, lastPointRef.current.y, midPoint.x, midPoint.y);
        ctx.stroke();
        lastPointRef.current = point;
    }
  };

  const stopDrawing = (setIsDrawing: (v: boolean) => void, lastPointRef: React.MutableRefObject<{ x: number; y: number } | null>) => {
    setIsDrawing(false);
    lastPointRef.current = null;
  };

  const clearCanvas = (canvasRef: React.RefObject<HTMLCanvasElement>, lastPointRef: React.MutableRefObject<{ x: number; y: number } | null>) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.beginPath();
      }
      lastPointRef.current = null;
  };

  const handleSaveTemplate = () => {
    const canvas = adminCanvasRef.current;
    const adminSignature = canvas ? canvas.toDataURL('image/png') : agreement?.adminSignature;
    saveAgreementTemplate(templateTitle, templateContent, adminSignature);
    alert('Master Agreement Template Published!');
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUserId && amount) {
      addPayment({
        userId: selectedUserId,
        amount: Number(amount),
        type: paymentType,
        status: PaymentStatus.SUCCESSFUL,
        date: new Date().toISOString(),
        description: paymentDescription || (paymentType === 'CREDIT' ? 'Referral Bonus' : 'Payout Withdrawal')
      });
      setAmount('');
      setPaymentDescription('');
      setSelectedUserId('');
      setPaymentType('CREDIT');
      alert('Transaction successfully recorded in system ledger.');
    }
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
        updateUserProfile(editingUser.id, editingUser);
        setEditingUser(null);
        alert('User profile updated successfully!');
    }
  };

  const handleCreateSalesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = createSalesUser(newSalesData);
    setLastCreatedSalesMember(result);
    setNewSalesData({ name: '', email: '', mobile: '' });
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.image && (!productForm.images || productForm.images.length === 0)) {
        alert("Please upload at least one product image.");
        return;
    }
    
    addProduct({
      name: productForm.name!,
      description: productForm.description || '',
      price: productForm.price!,
      discountPrice: productForm.discountPrice || undefined,
      colors: productForm.colors || [],
      category: productForm.category as any,
      sizes: productForm.sizes || ['M', 'L', 'XL'],
      stock: productForm.stock!,
      image: productForm.image || productForm.images![0],
      images: productForm.images || [],
      status: productForm.status as any
    });
    setIsProductModalOpen(false);
    setProductForm({ name: '', description: '', price: 0, discountPrice: 0, colors: [], sizes: [], category: 'Men' as any, stock: 0, image: '', images: [], status: 'Active' as any });
    setColorInput('');
    setSizeInput('');
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
        const newImages: string[] = [];
        const filesArray = Array.from(files);
        filesArray.forEach((file) => {
          const reader = new FileReader();
          reader.onloadend = () => {
              const res = reader.result as string;
              newImages.push(res);
              if (newImages.length === filesArray.length) {
                setProductForm(prev => ({ 
                  ...prev, 
                  images: [...(prev.images || []), ...newImages],
                  image: prev.image || newImages[0] 
                }));
              }
          };
          reader.readAsDataURL(file as Blob);
        });
    }
  };

  const removeImage = (index: number) => {
    setProductForm(prev => {
      const updatedImages = prev.images?.filter((_, i) => i !== index) || [];
      return {
        ...prev,
        images: updatedImages,
        image: updatedImages.length > 0 ? updatedImages[0] : ''
      };
    });
  };

  const addColor = () => {
    if (colorInput.trim() && !productForm.colors?.includes(colorInput.trim())) {
      setProductForm({ ...productForm, colors: [...(productForm.colors || []), colorInput.trim()] });
      setColorInput('');
    }
  };

  const removeColor = (color: string) => {
    setProductForm({ ...productForm, colors: productForm.colors?.filter(c => c !== color) });
  };

  const addSize = () => {
    if (sizeInput.trim() && !productForm.sizes?.includes(sizeInput.trim())) {
      setProductForm({ ...productForm, sizes: [...(productForm.sizes || []), sizeInput.trim()] });
      setSizeInput('');
    }
  };

  const removeSize = (size: string) => {
    setProductForm({ ...productForm, sizes: productForm.sizes?.filter(s => s !== size) });
  };

  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialForm.handle) return;
    connectSocialAccount(socialForm.platform, socialForm.handle);
    setIsSocialModalOpen(false);
    setSocialForm({ platform: 'Instagram' as any, handle: '' });
    alert('Social account linked successfully!');
  };

  const getFilteredUsers = (role?: Role) => {
      return users.filter(user => 
        (role ? user.role === role : true) &&
        (user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         user.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
  };

  const toggleUserSelection = (userId: string) => {
      setSelectedUserIds(prev => 
          prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
      );
  };

  const handleBulkAgreementUpdate = (status: 'APPROVED' | 'REJECTED') => {
      if (selectedUserIds.length === 0) return;
      const note = prompt(`Enter a note for bulk ${status.toLowerCase()} (optional):`) || undefined;
      bulkUpdateUserAgreementStatus(selectedUserIds, status, note);
      setSelectedUserIds([]);
      alert(`Successfully updated status for ${selectedUserIds.length} users.`);
  };

  const confirmAgreementStatus = (status: 'APPROVED' | 'REJECTED') => {
      if (reviewAgreementUser) {
          updateUserAgreementStatus(reviewAgreementUser.id, status, agreementNote);
          setReviewAgreementUser(null);
          setAgreementNote('');
      }
  };

  const handleResolvePasswordReset = (requestId: string, email: string) => {
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user) {
          alert(`Resolving request for ${user.name}. Reset password is: "password" (Demo Mode)`);
      } else {
          alert(`User with email ${email} not found, but resolving the generic request.`);
      }
      resolvePasswordReset(requestId);
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'Facebook': return <Facebook className="w-6 h-6 text-[#1877F2]" />;
      case 'Instagram': return <Instagram className="w-6 h-6 text-[#E4405F]" />;
      case 'Twitter': return <Twitter className="w-6 h-6 text-[#1DA1F2]" />;
      case 'LinkedIn': return <Linkedin className="w-6 h-6 text-[#0A66C2]" />;
      case 'YouTube': return <Youtube className="w-6 h-6 text-[#FF0000]" />;
      case 'WhatsApp': return <MessageCircle className="w-6 h-6 text-[#25D366]" />;
      case 'Snapchat': return <Ghost className="w-6 h-6 text-[#FFFC00] fill-current" />;
      default: return <Globe className="w-6 h-6" />;
    }
  };

  const exportLeadsToCSV = () => {
    if (leads.length === 0) {
      alert("No leads available to export.");
      return;
    }
    const headers = ["ID", "Name", "Email", "Mobile", "WhatsApp", "Status", "Created At", "Converted At", "Referrer", "Assigned To"];
    const rows = leads.map(lead => {
      const referrer = users.find(u => u.id === lead.referrerId)?.name || lead.referrerId;
      const assigned = users.find(u => u.id === lead.assignedTo)?.name || lead.assignedTo || 'Unassigned';
      return [lead.id, lead.name, lead.email, lead.mobile, lead.whatsapp, lead.status, new Date(lead.createdAt).toLocaleString(), lead.convertedAt ? new Date(lead.convertedAt).toLocaleString() : 'N/A', referrer, assigned];
    });
    const csvContent = [headers.join(","), ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `true_vision_leads_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportGlobalDataToCSV = () => {
    const csvRows = [];

    // 1. USERS SECTION
    csvRows.push(["--- SYSTEM USERS ---"]);
    csvRows.push(["ID", "Name", "Email", "Role", "Mobile", "WhatsApp", "Status", "Joined Date"]);
    users.forEach(u => {
      csvRows.push([u.id, u.name, u.email, u.role, u.mobile || "N/A", u.whatsapp || "N/A", u.agreementStatus || "N/A", u.joinedAt || "N/A"]);
    });
    csvRows.push([]); 

    // 2. LEADS SECTION
    csvRows.push(["--- SYSTEM LEADS ---"]);
    csvRows.push(["ID", "Name", "Email", "Mobile", "WhatsApp", "Status", "Referrer", "Assigned Agent", "Created At"]);
    leads.forEach(l => {
      const referrer = users.find(u => u.id === l.referrerId)?.name || l.referrerId;
      const agent = users.find(u => u.id === l.assignedTo)?.name || l.assignedTo || "Unassigned";
      csvRows.push([l.id, l.name, l.email, l.mobile, l.whatsapp, l.status, referrer, agent, l.createdAt]);
    });
    csvRows.push([]); 

    // 3. PAYMENTS SECTION
    csvRows.push(["--- FINANCIAL LEDGER ---"]);
    csvRows.push(["ID", "Target User", "Description", "Type", "Status", "Amount (INR)", "Date"]);
    payments.forEach(p => {
      const userName = users.find(u => u.id === p.userId)?.name || p.userId;
      csvRows.push([p.id, userName, p.description, p.type, p.status, p.amount, p.date]);
    });
    csvRows.push([]); 

    // 4. PRODUCTS SECTION
    csvRows.push(["--- PRODUCT INVENTORY ---"]);
    csvRows.push(["ID", "Name", "Category", "Stock", "Price", "Discount Price", "Status", "Created At"]);
    products.forEach(pr => {
      csvRows.push([pr.id, pr.name, pr.category, pr.stock, pr.price, pr.discountPrice || "None", pr.status, pr.createdAt]);
    });
    csvRows.push([]); 

    // 5. ORDERS SECTION
    csvRows.push(["--- CUSTOMER ORDERS ---"]);
    csvRows.push(["ID", "User", "Status", "Total Amount", "Items Count", "Payment Method", "Created At"]);
    orders.forEach(o => {
      const userName = users.find(u => u.id === o.userId)?.name || o.userId;
      csvRows.push([o.id, userName, o.status, o.totalAmount, o.items?.length || 0, o.paymentMethod, o.createdAt]);
    });

    const csvContent = csvRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `true_vision_full_dump_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.mobile.includes(searchTerm)
  );

  const agreementPendingUsers = users.filter(u => u.role !== Role.ADMIN && (u.agreementStatus === 'SIGNED' || u.agreementStatus === 'PENDING' || u.agreementStatus === 'REJECTED' || u.agreementStatus === 'APPROVED'));

  const DocPreview = ({ src, label }: { src?: string, label: string }) => {
      if (!src) return <div className="text-[9px] text-gray-300 font-black uppercase tracking-widest text-center px-4">Missing</div>;
      const isPdf = src.includes('application/pdf');
      return (
          <div className="aspect-square bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden flex items-center justify-center group relative cursor-pointer shadow-sm">
              {!isPdf ? (
                  <img src={src} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={label} />
              ) : (
                  <FileIcon className="w-10 h-10 text-indigo-50" />
              )}
              <div onClick={() => window.open(src)} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                  <Eye className="w-6 h-6 mb-1" />
                  <span className="text-[8px] font-black uppercase">View Full</span>
              </div>
          </div>
      );
  };

  const calculateDiscount = (price: number, discountPrice?: number) => {
    if (!price || !discountPrice || discountPrice >= price || price <= 0) return 0;
    return Math.round(((price - discountPrice) / price) * 100);
  };

  const handleUpdateRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    updateRecoverySettings(recoveryForm);
    setIsEditingRecovery(false);
    alert("Recovery Performance Protocols Updated Globally.");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white uppercase tracking-tight">Admin Control Center</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage operations, users, and platform growth</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportGlobalDataToCSV} className="flex items-center gap-2 text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-full border border-indigo-100 dark:border-indigo-800 hover:bg-indigo-100 transition-all shadow-sm mr-2 active:scale-95">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Comprehensive Master Export
          </button>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full border border-emerald-100 dark:border-emerald-800 uppercase tracking-widest shadow-sm">
              <Shield className="w-3.5 h-3.5" /> System Active
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
              { label: 'Total Users', val: totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Revenue', val: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Conversion', val: `${conversionRate}%`, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
              { label: 'Active Sales', val: activeSales, icon: Briefcase, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 transition-transform hover:scale-[1.02]">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}><stat.icon className="w-6 h-6" /></div>
                  <div>
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider">{stat.label}</p>
                      <h3 className="text-xl font-black text-gray-900 dark:text-white">{stat.val}</h3>
                  </div>
              </div>
          ))}
      </div>

      <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar">
        {[
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'sales', label: 'Sales Team', icon: Briefcase },
            { id: 'agreements', label: 'Agreements', icon: FileCheck },
            { id: 'recovery', label: 'Recovery Center', icon: ShieldAlert },
            { id: 'leads', label: 'Leads', icon: Layers },
            { id: 'payments', label: 'Payments', icon: DollarSign },
            { id: 'products', label: 'Products', icon: ShoppingBag },
            { id: 'integrations', label: 'Integrations', icon: Plug },
            { id: 'social', label: 'Social', icon: Share2 },
            { id: 'security', label: 'Security', icon: Lock },
            { id: 'settings', label: 'Builder', icon: PenTool }
        ].map(tab => (
            <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setSelectedUserIds([]); }}
                className={`flex items-center gap-2 px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all whitespace-nowrap relative
                    ${activeTab === tab.id ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
                {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-t-full" />}
            </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 min-h-[500px]">
        {activeTab === 'analytics' && (
            <div className="space-y-10 animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">User Acquisition</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={userTrendsData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="users" stroke="#6366f1" fill="#818cf8" fillOpacity={0.1} strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Lead Distribution</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={leadStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {leadStatusData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'recovery' && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                           <ShieldAlert className="w-6 h-6 text-rose-500" /> Recovery Command Center
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Audit underperforming nodes and manage recovery targets</p>
                    </div>
                    <button 
                        onClick={() => { setRecoveryForm({...recoverySettings}); setIsEditingRecovery(true); }}
                        className="px-6 py-3 bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-700 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-sm hover:border-indigo-400 transition-all flex items-center gap-2"
                    >
                        <Settings2 className="w-4 h-4" /> Global Protocols
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {[
                        { label: 'Daily Task Limit', val: recoverySettings.dailyTaskTarget, icon: AlarmClockCheck, color: 'text-indigo-600' },
                        { label: 'Monthly Task Limit', val: recoverySettings.monthlyTaskTarget, icon: Target, color: 'text-blue-600' },
                        { label: 'Daily Lead Limit', val: recoverySettings.dailyLeadTarget, icon: TrendingUp, color: 'text-emerald-600' }
                    ].map((target, i) => (
                        <div key={i} className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                            <div>
                                <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">{target.label}</p>
                                <p className={`text-2xl font-black ${target.color}`}>{target.val}</p>
                            </div>
                            <target.icon className={`w-8 h-8 opacity-20 ${target.color}`} />
                        </div>
                    ))}
                </div>

                <div className="overflow-x-auto rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr>
                                <th className="px-8 py-5">Node Identity</th>
                                <th className="px-8 py-5">Pulse (Tasks D/M)</th>
                                <th className="px-8 py-5">Pipeline (Leads D/M)</th>
                                <th className="px-8 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Operation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {recoveryUsers.map(user => (
                                <tr key={user.id} className="hover:bg-rose-50/10 dark:hover:bg-rose-900/10 transition-colors">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`} className="w-9 h-9 rounded-full border-2 border-rose-100" />
                                            <div>
                                                <p className="font-bold text-sm text-gray-900 dark:text-white leading-none mb-1">{user.name}</p>
                                                <p className="text-[9px] text-gray-400 font-mono uppercase tracking-widest">{user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-black ${user.dailyTasks < recoverySettings.dailyTaskTarget ? 'text-rose-500' : 'text-emerald-500'}`}>D: {user.dailyTasks}</span>
                                            <div className="w-px h-3 bg-gray-200" />
                                            <span className="text-xs font-black text-gray-500">M: {user.monthlyTasks}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-black ${user.dailyLeads < recoverySettings.dailyLeadTarget ? 'text-rose-500' : 'text-emerald-500'}`}>D: {user.dailyLeads}</span>
                                            <div className="w-px h-3 bg-gray-200" />
                                            <span className="text-xs font-black text-gray-500">M: {user.monthlyLeads}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-lg text-[8px] font-black uppercase tracking-widest border border-rose-100">Low Pulse</span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button 
                                            onClick={() => {
                                                const amt = prompt(`Enter Performance Penalty for ${user.name} (INR):`, "250");
                                                if (amt) {
                                                    addPayment({
                                                        userId: user.id,
                                                        amount: Number(amt),
                                                        type: 'DEBIT',
                                                        status: PaymentStatus.SUCCESSFUL,
                                                        date: new Date().toISOString(),
                                                        description: "Performance Penalty: Minimum KPI Threshold Not Met"
                                                    });
                                                    alert("Penalty applied to entity wallet.");
                                                }
                                            }}
                                            className="px-5 py-2 bg-rose-600 text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg active:scale-95"
                                        >
                                            Fine Node
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {recoveryUsers.length === 0 && (
                                <tr><td colSpan={5} className="px-8 py-20 text-center opacity-30 italic uppercase text-[10px] font-black tracking-[0.4em]">All global nodes optimized</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeTab === 'security' && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center px-2">
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white">Security Requests</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage password recovery and sensitive system actions</p>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl text-rose-600">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{passwordResetRequests.length} Active Requests</span>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr>
                                <th className="px-8 py-5">Requested Email</th>
                                <th className="px-8 py-5">Timestamp</th>
                                <th className="px-8 py-5">Identified User</th>
                                <th className="px-8 py-5 text-right">Operation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {passwordResetRequests.map(req => {
                                const matchedUser = users.find(u => u.email.toLowerCase() === req.email.toLowerCase());
                                return (
                                    <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-rose-50 dark:bg-rose-900/20 rounded-xl text-rose-500"><Key className="w-5 h-5" /></div>
                                                <span className="font-bold text-sm text-gray-900 dark:text-white">{req.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-gray-400 font-mono text-[10px]">
                                                <Clock className="w-3.5 h-3.5" /> {new Date(req.timestamp).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            {matchedUser ? (
                                                <div className="flex items-center gap-2">
                                                    <img src={matchedUser.avatar || `https://ui-avatars.com/api/?name=${matchedUser.name}`} className="w-6 h-6 rounded-full border border-gray-200" />
                                                    <span className="text-xs font-black uppercase tracking-tight text-indigo-600 dark:text-indigo-400">{matchedUser.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-[10px] text-rose-400 uppercase font-black tracking-widest italic">Ghost Record</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button 
                                                onClick={() => handleResolvePasswordReset(req.id, req.email)}
                                                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2 ml-auto"
                                            >
                                                <CheckCircle className="w-3.5 h-3.5" /> Resolve and Reset
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {passwordResetRequests.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-8 py-20 text-center">
                                        <div className="opacity-20 flex flex-col items-center gap-3">
                                            <Shield className="w-16 h-16 text-gray-300" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.4em]">Security Logs Clean</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {(activeTab === 'users' || activeTab === 'sales' || activeTab === 'agreements') && (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative max-w-md w-full">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or email..." className="w-full pl-10 pr-4 py-2 border border-gray-100 dark:bg-gray-700 dark:border-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <div className="flex items-center gap-3">
                        {activeTab === 'sales' && (
                            <button onClick={() => setIsCreateSalesModalOpen(true)} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 hover:bg-indigo-700 transition-all active:scale-95">
                                <UserPlus className="w-4 h-4" /> New Sales Member
                            </button>
                        )}
                        {selectedUserIds.length > 0 && (
                            <div className="flex items-center gap-3 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-2xl border border-indigo-100 dark:border-indigo-800 animate-slideDown">
                                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-300">{selectedUserIds.length} Selected</span>
                                <div className="h-4 w-px bg-indigo-200 dark:bg-indigo-800" />
                                <button onClick={() => handleBulkAgreementUpdate('APPROVED')} className="flex items-center gap-1 text-[9px] font-black uppercase text-emerald-600 hover:text-emerald-700"><CheckCircle className="w-3.5 h-3.5" /> Approve</button>
                                <button onClick={() => handleBulkAgreementUpdate('REJECTED')} className="flex items-center gap-1 text-[9px] font-black uppercase text-rose-600 hover:text-rose-700"><XCircle className="w-3.5 h-3.5" /> Reject</button>
                                <button onClick={() => setSelectedUserIds([])} className="text-gray-400 hover:text-gray-600 transition-colors"><X className="w-3.5 h-3.5" /></button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr>
                                <th className="px-6 py-4 w-10">
                                    <button 
                                        onClick={() => {
                                            const visibleUsers = activeTab === 'agreements' ? agreementPendingUsers : getFilteredUsers(activeTab === 'sales' ? Role.SALES : Role.USER);
                                            if (selectedUserIds.length === visibleUsers.length) setSelectedUserIds([]);
                                            else setSelectedUserIds(visibleUsers.map(u => u.id));
                                        }}
                                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                                    >
                                        {selectedUserIds.length > 0 ? <CheckSquare className="w-4 h-4 text-indigo-600" /> : <Square className="w-4 h-4" />}
                                    </button>
                                </th>
                                <th className="px-6 py-4">Profile</th>
                                {activeTab !== 'agreements' && <th className="px-6 py-4">Role</th>}
                                <th className="px-6 py-4">KYC Status</th>
                                <th className="px-6 py-4 text-right">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {(activeTab === 'agreements' ? agreementPendingUsers : getFilteredUsers(activeTab === 'sales' ? Role.SALES : Role.USER)).map(user => (
                                <tr key={user.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors ${selectedUserIds.includes(user.id) ? 'bg-indigo-50/30 dark:bg-indigo-900/10' : ''}`}>
                                    <td className="px-6 py-4 w-10">
                                        <button onClick={() => toggleUserSelection(user.id)} className="p-1 hover:bg-indigo-50 rounded transition-colors">{selectedUserIds.includes(user.id) ? <CheckSquare className="w-4 h-4 text-indigo-600" /> : <Square className="w-4 h-4" />}</button>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff`} className="w-9 h-9 rounded-full ring-2 ring-gray-100 dark:ring-gray-800" />
                                            <div><p className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</p><p className="text-[10px] text-gray-400 font-mono uppercase">{user.id}</p></div>
                                        </div>
                                    </td>
                                    {activeTab !== 'agreements' && <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${user.role === Role.ADMIN ? 'bg-purple-100 text-purple-700' : user.role === Role.SALES ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'}`}>{user.role}</span></td>}
                                    <td className="px-6 py-4">
                                        <button onClick={() => {setReviewAgreementUser(user); setAgreementNote(user.agreementNotes || '');}} className={`flex items-center gap-1.5 text-[10px] font-black uppercase px-2 py-1 rounded-lg transition-colors ${user.agreementStatus === 'APPROVED' ? 'text-emerald-600 bg-emerald-50' : user.agreementStatus === 'SIGNED' ? 'text-blue-600 bg-blue-50' : 'text-amber-600 bg-amber-50'}`}>
                                            {user.agreementStatus === 'APPROVED' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}{user.agreementStatus || 'PENDING'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleWelcomeEmail(user)}
                                                className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"
                                                title="Send Welcome Email"
                                            >
                                                <Mail className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleOpenPayLink(user)}
                                                className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"
                                                title="Generate Payment Link"
                                            >
                                                <CreditCard className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleDownloadUserAgreement(user)} 
                                                className={`p-2 rounded-xl transition-all ${user.hasSignedAgreement ? 'text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20' : 'text-gray-300 hover:text-gray-400'}`}
                                                title={user.hasSignedAgreement ? "Download Executed Agreement" : "Download Draft Copy"}
                                            >
                                                <FileDown className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setEditingUser(user)} className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                                            <button onClick={() => deleteUser(user.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeTab === 'leads' && (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative max-w-md w-full">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input type="text" placeholder="Search leads..." className="w-full pl-10 pr-4 py-2 border border-gray-100 dark:bg-gray-700 dark:border-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <button onClick={exportLeadsToCSV} className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all"><Download className="w-3.5 h-3.5" /> Export CSV</button>
                </div>
                <div className="overflow-x-auto rounded-3xl border border-gray-100 dark:border-gray-700">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr>
                                <th className="px-6 py-5">Lead Identity</th>
                                <th className="px-6 py-5">Source</th>
                                <th className="px-6 py-5">Handling Agent</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5 text-right">Dossier</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {filteredLeads.map(lead => (
                                <React.Fragment key={lead.id}>
                                    <tr className={`hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-all cursor-pointer group ${expandedLeadId === lead.id ? 'bg-indigo-50/20' : ''}`} onClick={() => setExpandedLeadId(expandedLeadId === lead.id ? null : lead.id)}>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                                                    <UserIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-gray-900 dark:text-white leading-none mb-1">{lead.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-mono">{lead.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-100">
                                                    <img src={users.find(u => u.id === lead.referrerId)?.avatar || `https://ui-avatars.com/api/?name=${lead.referrerId}`} className="w-full h-full object-cover" />
                                                </div>
                                                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">{users.find(u => u.id === lead.referrerId)?.name || 'Direct'}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            {lead.assignedTo ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{users.find(u => u.id === lead.assignedTo)?.name}</p>
                                                </div>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 italic">Unassigned Queue</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.1em] shadow-sm border ${lead.status === LeadStatus.SUCCESSFUL ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : lead.status === LeadStatus.NOT_ANSWERING ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className={`p-2 rounded-full inline-flex transition-colors ${expandedLeadId === lead.id ? 'bg-indigo-600 text-white' : 'text-gray-300 group-hover:text-indigo-500'}`}>
                                                {expandedLeadId === lead.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedLeadId === lead.id && (
                                        <tr>
                                            <td colSpan={5} className="p-0 border-t border-gray-100 dark:border-gray-700 animate-slideDown bg-gray-50/30 dark:bg-gray-900/10">
                                                <div className="p-10 lg:p-14">
                                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                                                        <div className="space-y-10">
                                                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
                                                                <Info className="w-4 h-4 text-indigo-500" /> Identity
                                                            </h4>
                                                            <div className="grid grid-cols-1 gap-6">
                                                                {[
                                                                    { label: 'Cellular', val: lead.mobile, icon: Phone, color: 'text-indigo-500' },
                                                                    { label: 'Email Hub', val: lead.email, icon: Mail, color: 'text-blue-500' },
                                                                    { label: 'WhatsApp', val: lead.whatsapp, icon: MessageCircle, color: 'text-emerald-500' }
                                                                ].map((info, i) => (
                                                                    <div key={i} className="flex items-center gap-5">
                                                                        <div className={`p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-lg ${info.color}`}><info.icon className="w-6 h-6" /></div>
                                                                        <div>
                                                                            <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1.5">{info.label}</p>
                                                                            <p className="text-base font-bold text-gray-900 dark:text-white leading-none">{info.val}</p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="space-y-10">
                                                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
                                                                <RefreshCw className="w-4 h-4 text-indigo-500" /> Meta
                                                            </h4>
                                                            <div className="p-8 bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-inner">
                                                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] block mb-4 flex items-center gap-2"><StickyNote className="w-4 h-4" /> Notes</label>
                                                                <p className="text-sm text-gray-500 dark:text-gray-400 italic leading-relaxed">
                                                                    "{lead.notes || 'No operational notes provided.'}"
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-10">
                                                            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4">
                                                                <History className="w-4 h-4 text-indigo-500" /> Timeline
                                                            </h4>
                                                            <div className="space-y-4 max-h-[300px] overflow-y-auto scrollbar-thin">
                                                                {lead.interactions?.map(int => (
                                                                    <div key={int.id} className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-50 dark:border-gray-700 shadow-md">
                                                                        <p className="text-[10px] font-black uppercase text-indigo-600">{int.type}</p>
                                                                        <p className="text-[9px] text-gray-400">{new Date(int.date).toLocaleString()}</p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeTab === 'payments' && (
            <div className="space-y-8 animate-fadeIn">
                {!isRazorpayConnected ? (
                    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-12 rounded-[3rem] border-4 border-dashed border-indigo-100 dark:border-indigo-900/30 text-center space-y-8 shadow-2xl animate-pulse">
                        <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                            <Zap className="w-12 h-12 fill-current" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Gateway Inactive</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-lg max-w-xl mx-auto leading-relaxed">
                                To enable real-time digital settlements and bank transfers, you must connect your administrative Razorpay merchant account first.
                            </p>
                        </div>
                        <div className="pt-6">
                            <button 
                                onClick={handleConnectRazorpay}
                                className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-sm tracking-[0.2em] shadow-2xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3 mx-auto"
                            >
                                <LinkIcon className="w-6 h-6" /> Initialize Razorpay Connection
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest italic">Requires Merchant MID & API Protocol Access</p>
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900/30 p-8 rounded-3xl border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-8 px-2">
                            <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Settlement Intelligence</h3>
                            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 text-[8px] font-black uppercase tracking-widest">
                                <Zap className="w-3 h-3 fill-current" /> Razorpay Gateway: Online
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <form onSubmit={handlePaymentSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Target User</label>
                                    <select required className="w-full p-4 rounded-xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none text-sm font-bold shadow-sm" value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)}>
                                        <option value="">Select Account</option>
                                        {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Amount (₹)</label>
                                        <input type="number" required placeholder="0.00" className="w-full p-4 rounded-xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none text-sm font-mono shadow-sm" value={amount} onChange={e => setAmount(e.target.value)} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Entry Type</label>
                                        <select className="w-full p-4 rounded-xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none text-sm font-bold shadow-sm" value={paymentType} onChange={e => setPaymentType(e.target.value as 'CREDIT' | 'DEBIT')}>
                                            <option value="CREDIT">Credit (Add Funds)</option>
                                            <option value="DEBIT">Debit (Withdrawal)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Remarks</label>
                                <input type="text" placeholder="e.g., Performance Bonus Q3" className="w-full p-4 rounded-xl border border-gray-100 dark:border-gray-800 dark:border-gray-700 dark:text-white outline-none text-sm shadow-sm" value={paymentDescription} onChange={e => setPaymentDescription(e.target.value)} />
                            </div>
                            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-3">
                                <Plus className="w-5 h-5" /> Commit Entry to Ledger
                            </button>
                        </form>

                        {/* Dynamic Settlement Node Info */}
                        <div className="flex flex-col">
                            <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1">Settlement Node Intelligence</label>
                            {activeSelectedUser ? (
                            <div className="flex-1 bg-white dark:bg-gray-800 p-6 rounded-2xl border-2 border-indigo-50 dark:border-indigo-900/30 shadow-inner space-y-6 animate-fadeIn">
                                <div className="flex items-center gap-4 border-b border-gray-50 dark:border-gray-700 pb-4">
                                    <img src={activeSelectedUser.avatar || `https://ui-avatars.com/api/?name=${activeSelectedUser.name}`} className="w-12 h-12 rounded-full border-2 border-indigo-100" />
                                    <div>
                                    <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none mb-1">{activeSelectedUser.name}</h4>
                                    <p className="text-[9px] text-indigo-500 font-mono font-bold">{activeSelectedUser.id}</p>
                                    </div>
                                    <div className="ml-auto text-right">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Net Portfolio</p>
                                    <p className={`text-lg font-black tracking-tighter ${activeUserBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>₹{activeUserBalance.toLocaleString()}</p>
                                    </div>
                                </div>

                                {activeSelectedUser.bankAccounts && activeSelectedUser.bankAccounts.length > 0 ? (
                                <div className="space-y-4">
                                    {activeSelectedUser.bankAccounts.filter(a => a.isPrimary || activeSelectedUser.bankAccounts?.length === 1).map(account => (
                                        <div key={account.id} className="p-4 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-xl border border-indigo-100/50 dark:border-indigo-800/30 relative">
                                        <div className="absolute top-4 right-4 bg-indigo-600 text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full">Primary Node</div>
                                        <div className="flex items-center gap-3 mb-4">
                                            <Landmark className="w-6 h-6 text-indigo-600" />
                                            <p className="font-black text-sm text-gray-900 dark:text-white uppercase tracking-tight">{account.bankName}</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Beneficiary</p>
                                            <p className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase">{account.accountHolder}</p>
                                            </div>
                                            <div>
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">IFSC Code</p>
                                            <p className="text-[11px] font-bold text-gray-700 dark:text-gray-300 font-mono">{account.ifsc}</p>
                                            </div>
                                            <div className="col-span-2 space-y-3">
                                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">A/C Number</p>
                                            <div className="flex items-center justify-between bg-white dark:bg-gray-900 p-2.5 rounded-lg border border-indigo-50 dark:border-indigo-800 shadow-inner">
                                                <p className="text-sm font-black text-indigo-600 dark:text-indigo-400 font-mono tracking-widest">{account.accountNumber}</p>
                                                <button onClick={() => { navigator.clipboard.writeText(account.accountNumber); alert('A/C Copied!'); }} className="text-gray-300 hover:text-indigo-500 transition-colors"><Copy className="w-3.5 h-3.5" /></button>
                                            </div>
                                            
                                            {/* Razorpay Pay Button Integration */}
                                            <button 
                                                onClick={() => handleGatewayPayout(activeSelectedUser, account)}
                                                disabled={isProcessingPayout}
                                                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3"
                                            >
                                                {isProcessingPayout ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
                                                {isProcessingPayout ? 'Processing...' : 'Direct Settlement via Razorpay'}
                                            </button>
                                            </div>
                                        </div>
                                        </div>
                                    ))}
                                    <p className="text-[9px] text-center text-gray-400 font-medium italic">Perform digital payout using encrypted gateway protocol.</p>
                                </div>
                                ) : (
                                <div className="py-12 flex flex-col items-center justify-center text-center opacity-40">
                                    <AlertCircle className="w-12 h-12 text-gray-300 mb-3" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">No Settlement Nodes Indexed</p>
                                    <p className="text-[8px] font-bold text-gray-400 mt-2">User must link a bank account in their profile.</p>
                                </div>
                                )}
                            </div>
                            ) : (
                            <div className="flex-1 bg-gray-50/50 dark:bg-gray-900/20 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-center p-8">
                                <Wallet className="w-12 h-12 text-gray-200 mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">Select Entity to Audit</p>
                            </div>
                            )}
                        </div>
                        </div>
                    </div>
                )}
                <div className="overflow-x-auto rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr><th className="px-6 py-5">Identity</th><th className="px-6 py-5">Description</th><th className="px-6 py-5">Type</th><th className="px-6 py-5 text-right">Value</th><th className="px-6 py-5 text-right">Operations</th></tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {payments.slice().reverse().map(p => (
                                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                    <td className="px-6 py-4 font-bold text-sm text-gray-900 dark:text-white">{users.find(u => u.id === p.userId)?.name || p.userId}</td>
                                    <td className="px-6 py-4 text-xs text-gray-500">{p.description}</td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-[8px] font-black uppercase ${p.type === 'CREDIT' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{p.type}</span></td>
                                    <td className={`px-6 py-4 text-right font-black ${p.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>₹{p.amount.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-right">
                                        {p.description.toLowerCase().includes('gateway') && (
                                            <button 
                                                onClick={() => alert("Connecting to Digital Ledger Audit API... Status: Captured.")}
                                                className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100 hover:bg-indigo-100 transition-all"
                                            >
                                                Verify Txn
                                            </button>
                                        )}
                                        <span className="ml-4 text-[10px] text-gray-400 font-mono">{new Date(p.date).toLocaleDateString()}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeTab === 'products' && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center"><h3 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white">Product Catalog</h3><button onClick={() => setIsProductModalOpen(true)} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-xl active:scale-95 transition-all"><Plus className="w-5 h-5" /> New Product</button></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {products.map(product => {
                        const discountPercent = calculateDiscount(product.price, product.discountPrice);
                        return (
                        <div key={product.id} className="bg-white dark:bg-gray-900/40 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-6 group relative hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
                            <div className="w-full md:w-48 h-48 shrink-0 relative">
                                <ProductSlideshow images={product.images || [product.image]} />
                                {discountPercent > 0 && (
                                    <div className="absolute top-3 left-3 bg-rose-500 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-xl shadow-lg z-10 animate-pulse ring-4 ring-rose-500/10">
                                        -{discountPercent}% OFF
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 flex flex-col pt-2">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-black uppercase text-indigo-500 tracking-[0.2em]">{product.category}</span>
                                    <button onClick={() => deleteProduct(product.id)} className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-2xl transition-all active:scale-90"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                <h4 className="font-black text-xl text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{product.name}</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed font-medium">{product.description}</p>
                                
                                <div className="flex flex-wrap gap-2.5 mb-6">
                                    {product.colors && product.colors.map((c, idx) => (
                                        <div key={idx} className="w-5 h-5 rounded-full border-2 border-gray-200 dark:border-gray-600 shadow-sm transition-transform hover:scale-125 cursor-help" style={{ backgroundColor: c.toLowerCase() }} title={c} />
                                    ))}
                                    {product.sizes && product.sizes.map((s, idx) => (
                                        <span key={idx} className="px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded-lg text-[9px] font-black uppercase text-gray-400 border border-gray-100 dark:border-gray-700">{s}</span>
                                    ))}
                                </div>

                                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-gray-50 dark:border-gray-800">
                                    <div className="flex flex-col">
                                        {product.discountPrice ? (
                                            <div className="flex flex-col">
                                                <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">₹{product.discountPrice.toLocaleString()}</span>
                                                <span className="text-[11px] text-gray-400 line-through font-bold decoration-rose-500/50">₹{product.price.toLocaleString()}</span>
                                            </div>
                                        ) : (
                                            <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">₹{product.price.toLocaleString()}</span>
                                        )}
                                    </div>
                                    <div className="h-10 w-px bg-gray-100 dark:bg-gray-800 mx-2" />
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Availability</span>
                                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border ${product.stock < 10 ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                            {product.stock} Units
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )})}
                </div>
                {products.length === 0 && (
                    <div className="py-24 text-center bg-gray-50 dark:bg-gray-900/50 rounded-[3rem] border border-gray-100 dark:border-gray-800 opacity-40">
                        <ShoppingBag className="w-16 h-16 mx-auto mb-6 text-gray-300" />
                        <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-400">Inventory Database Exhausted</p>
                    </div>
                )}
            </div>
        )}

        {activeTab === 'integrations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
                {integrations.map(int => (
                    <div key={int.id} className="bg-white dark:bg-gray-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col hover:border-indigo-200 transition-colors">
                        <div className="flex items-start justify-between mb-6">
                            <div className={`p-4 rounded-2xl ${int.status === 'connected' ? 'bg-indigo-50' : 'bg-gray-50'}`}>{int.type === 'google_sheets' ? <FileSpreadsheet className="w-10 h-10 text-emerald-600" /> : <Database className="w-10 h-10 text-blue-600" />}</div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${int.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{int.status}</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{int.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 flex-1 leading-relaxed">{int.description}</p>
                        <div className="flex flex-col gap-3">
                            <button onClick={() => triggerSync(int.id)} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center hover:bg-indigo-700 transition-colors"><RefreshCw className="w-4 h-4 mr-2" /> Sync Records</button>
                            {int.status === 'connected' ? <button onClick={() => updateIntegration(int.id, 'disconnected')} className="w-full py-3 text-rose-500 text-xs font-black uppercase">Disconnect</button> : <button onClick={() => updateIntegration(int.id, 'connected')} className="w-full py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold text-xs uppercase">Connect</button>}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {activeTab === 'social' && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white">Social Presence</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Monitor engagement and linked brand profiles</p>
                    </div>
                    <button onClick={() => setIsSocialModalOpen(true)} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 hover:bg-indigo-700 transition-all active:scale-95">
                        <Plus className="w-4 h-4" /> Link Profile
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {socialAccounts.map(account => (
                        <div key={account.id} className="bg-white dark:bg-gray-800 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                            <div className="flex items-center justify-between mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-900 flex items-center justify-center shadow-inner">
                                    {getSocialIcon(account.platform)}
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${account.status === 'Connected' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                        {account.status}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-black text-gray-900 dark:text-white text-lg leading-tight">{account.profileName}</h4>
                                <p className="text-xs text-indigo-500 font-mono font-bold mt-0.5">{account.handle}</p>
                            </div>
                            <div className="mt-6 pt-6 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Followers</p>
                                    <p className="text-xl font-black text-gray-900 dark:text-white">{account.followers}</p>
                                </div>
                                <button onClick={() => disconnectSocialAccount(account.id)} className="p-2.5 text-gray-400 hover:text-rose-500 bg-gray-50 dark:bg-gray-900 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
                <div className="bg-gray-50 dark:bg-gray-900/30 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6"><h3 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><FileText className="w-4 h-4" /> Agreement Builder</h3></div>
                    <div className="space-y-6">
                        <div><label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1.5 block">Revision Title</label><input type="text" className="w-full p-3 rounded-xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none text-sm font-bold" value={templateTitle} onChange={e => setTemplateTitle(e.target.value)} /></div>
                        <div><label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1.5 block">Document Text</label><textarea className="w-full p-5 rounded-xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none min-h-[300px] font-mono text-xs leading-relaxed" value={templateContent} onChange={e => setTemplateContent(e.target.value)} /></div>
                        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <div>
                                <label className="text-[10px] font-black uppercase text-indigo-600 tracking-widest mb-1.5 block flex items-center gap-1.5"><PenTool className="w-3.5 h-3.5" /> Admin Signature Pad</label>
                                <div className="border-2 border-dashed border-indigo-100 rounded-2xl bg-white dark:bg-gray-900 touch-none overflow-hidden h-40 relative shadow-inner">
                                    {agreement?.adminSignature && !isAdminDrawing && (<div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 z-10 flex flex-col items-center justify-center animate-fadeIn"><img src={agreement.adminSignature} className="h-20 object-contain mb-2" /><button onClick={() => { clearCanvas(adminCanvasRef, adminLastPoint); setIsAdminDrawing(true); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">Reset Signature</button></div>)}
                                    <canvas ref={adminCanvasRef} width={600} height={200} className="w-full h-full cursor-crosshair" onMouseDown={(e) => startDrawing(e, adminCanvasRef, setIsAdminDrawing, adminLastPoint)} onMouseMove={(e) => draw(e, adminCanvasRef, isAdminDrawing, adminLastPoint)} onMouseUp={() => stopDrawing(setIsAdminDrawing, adminLastPoint)} onMouseLeave={() => stopDrawing(setIsAdminDrawing, adminLastPoint)} onTouchStart={(e) => startDrawing(e, adminCanvasRef, setIsAdminDrawing, adminLastPoint)} onTouchMove={(e) => draw(e, adminCanvasRef, isAdminDrawing, adminLastPoint)} onTouchEnd={() => stopDrawing(setIsAdminDrawing, adminLastPoint)} />
                                </div>
                            </div>
                        </div>
                        <div className="pt-4"><button onClick={handleSaveTemplate} className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"><Save className="w-4 h-4" /> Save Master Template</button></div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Recovery Settings Modal (Edit Access for Admin) */}
      {isEditingRecovery && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown">
                  <div className="flex justify-between items-center mb-8">
                      <div>
                        <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">Recovery Protocols</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Configure global performance triggers</p>
                      </div>
                      <button onClick={() => setIsEditingRecovery(false)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all"><X className="w-6 h-6" /></button>
                  </div>
                  
                  <form onSubmit={handleUpdateRecovery} className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Daily Task Threshold</label>
                          <input type="number" required className="w-full p-4 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold" value={recoveryForm.dailyTaskTarget} onChange={e => setRecoveryForm({...recoveryForm, dailyTaskTarget: Number(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Monthly Task Threshold</label>
                          <input type="number" required className="w-full p-4 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold" value={recoveryForm.monthlyTaskTarget} onChange={e => setRecoveryForm({...recoveryForm, monthlyTaskTarget: Number(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Daily Lead Threshold</label>
                          <input type="number" required className="w-full p-4 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold" value={recoveryForm.dailyLeadTarget} onChange={e => setRecoveryForm({...recoveryForm, dailyLeadTarget: Number(e.target.value)})} />
                      </div>
                      <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3 mt-6">
                          <Save className="w-5 h-5" /> Commit System Updates
                      </button>
                  </form>
              </div>
          </div>
      )}

      {/* Payment Link Modal */}
      {isPayLinkModalOpen && selectedUserForLink && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-8 border border-gray-200 dark:border-gray-700 animate-slideDown overflow-hidden">
                  <div className="flex justify-between items-center mb-8">
                      <div>
                        <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">Payment Hub</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Generate settlement gateway</p>
                      </div>
                      <button onClick={() => setIsPayLinkModalOpen(false)} className="p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-rose-500 transition-colors rounded-full"><X className="w-6 h-6" /></button>
                  </div>
                  
                  <div className="space-y-6">
                      <div className="flex items-center gap-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                          <img src={selectedUserForLink.avatar || `https://ui-avatars.com/api/?name=${selectedUserForLink.name}`} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                          <div>
                              <p className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tight">{selectedUserForLink.name}</p>
                              <p className="text-[9px] text-indigo-500 font-mono font-bold uppercase">{selectedUserForLink.id}</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Settlement Amount (₹)</label>
                              <div className="relative">
                                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-black">₹</div>
                                  <input type="number" className="w-full pl-10 pr-4 py-4 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono text-lg font-black" value={payLinkAmount} onChange={e => setPayLinkAmount(e.target.value)} />
                              </div>
                          </div>
                          <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest ml-1">Invoice / Reference ID</label>
                              <input type="text" className="w-full p-4 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 font-bold text-sm uppercase" value={payLinkInvoice} onChange={e => setPayLinkInvoice(e.target.value)} />
                          </div>
                      </div>

                      {generatedLink ? (
                          <div className="space-y-4 animate-fadeIn">
                              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-2xl">
                                  <label className="text-[8px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-widest mb-1.5 block">Active Payment Protocol</label>
                                  <div className="flex items-center gap-2">
                                      <div className="flex-1 truncate bg-white dark:bg-gray-800 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900 text-[10px] font-mono font-bold text-gray-500 select-all">{generatedLink}</div>
                                      <button 
                                        onClick={() => { navigator.clipboard.writeText(generatedLink); alert('Payment Link Copied!'); }}
                                        className="p-3 bg-emerald-500 text-white rounded-xl shadow-lg active:scale-90 transition-transform"
                                      >
                                          <Copy className="w-4 h-4" />
                                      </button>
                                  </div>
                              </div>
                              <p className="text-[9px] text-center text-gray-400 font-medium italic">Share this link with the user to initiate secure checkout.</p>
                          </div>
                      ) : (
                          <button 
                            onClick={generatePaymentLink}
                            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-3"
                          >
                              <Zap className="w-5 h-5 fill-current" /> Deploy Link
                          </button>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Create Sales Member Modal */}
      {isCreateSalesModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-8 border border-gray-200 dark:border-gray-700 animate-slideDown">
                  <div className="flex justify-between items-center mb-8">
                      <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">Onboard Sales Rep</h3>
                      <button onClick={() => setIsCreateSalesModalOpen(false)} className="text-gray-400 hover:text-rose-500 transition-colors"><X className="w-6 h-6" /></button>
                  </div>
                  
                  {lastCreatedSalesMember ? (
                      <div className="space-y-6 text-center animate-fadeIn">
                          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-2">
                              <CheckCircle className="w-10 h-10" />
                          </div>
                          <h4 className="text-lg font-black dark:text-white uppercase">Credentials Generated</h4>
                          <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-4 text-left">
                              <div>
                                  <label className="text-[8px] font-black uppercase text-gray-400 tracking-widest block mb-1">System ID</label>
                                  <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                                      <span className="font-mono text-sm font-bold text-indigo-600">{lastCreatedSalesMember.id}</span>
                                      <button onClick={() => { navigator.clipboard.writeText(lastCreatedSalesMember.id); alert('ID Copied!'); }} className="p-2 text-gray-400 hover:text-indigo-600"><Copy className="w-4 h-4" /></button>
                                  </div>
                              </div>
                              <div>
                                  <label className="text-[8px] font-black uppercase text-gray-400 tracking-widest block mb-1">Security Password</label>
                                  <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                                      <span className="font-mono text-sm font-bold text-rose-600">{lastCreatedSalesMember.password}</span>
                                      <button onClick={() => { navigator.clipboard.writeText(lastCreatedSalesMember.password); alert('Password Copied!'); }} className="p-2 text-gray-400 hover:text-indigo-600"><Copy className="w-4 h-4" /></button>
                                  </div>
                              </div>
                          </div>
                          <button onClick={() => { setLastCreatedSalesMember(null); setIsCreateSalesModalOpen(false); }} className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase text-xs tracking-widest">Close Record</button>
                      </div>
                  ) : (
                    <form onSubmit={handleCreateSalesSubmit} className="space-y-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Full Name</label>
                            <input type="text" required placeholder="Legal Name" className="w-full p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm" value={newSalesData.name} onChange={e => setNewSalesData({ ...newSalesData, name: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Company Email</label>
                            <input type="email" required placeholder="sales@truevisionsales.com" className="w-full p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm" value={newSalesData.email} onChange={e => setNewSalesData({ ...newSalesData, email: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Contact No.</label>
                            <input type="tel" required placeholder="Primary Mobile" className="w-full p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-mono shadow-sm" value={newSalesData.mobile} onChange={e => setNewSalesData({ ...newSalesData, mobile: e.target.value })} />
                        </div>
                        <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2">
                            <Briefcase className="w-4 h-4" /> Initialize Account
                        </button>
                    </form>
                  )}
              </div>
          </div>
      )}

      {/* Social Modal */}
      {isSocialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md p-8 border border-gray-200 dark:border-gray-700 animate-slideDown">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold dark:text-white uppercase tracking-tight">Link Social Profile</h3>
              <button onClick={() => setIsSocialModalOpen(false)} className="text-gray-400 hover:text-rose-500 transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSocialSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Platform</label>
                <select required className="w-full p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm" value={socialForm.platform} onChange={e => setSocialForm({ ...socialForm, platform: e.target.value as any })}>
                  {['Facebook', 'Instagram', 'Twitter', 'LinkedIn', 'YouTube', 'WhatsApp', 'Snapchat'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Handle / ID</label>
                <input type="text" required placeholder="@truevisionsales" className="w-full p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-mono shadow-sm" value={socialForm.handle} onChange={e => setSocialForm({ ...socialForm, handle: e.target.value })} />
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95">Link Profile</button>
            </form>
          </div>
        </div>
      )}

      {/* Enhanced Product Modal with Multiple Images and Full Description */}
      {isProductModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-4xl p-8 border border-gray-200 dark:border-gray-700 animate-slideDown overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black dark:text-white uppercase tracking-tight">Add New Stock</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Populate your catalog with premium items</p>
                </div>
                <button onClick={() => setIsProductModalOpen(false)} className="p-3 bg-gray-50 dark:bg-gray-900 rounded-full text-gray-400 hover:text-rose-500 transition-colors shadow-sm active:scale-90"><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleProductSubmit} className="space-y-8">
                
                {/* Image Upload Zone */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 flex items-center gap-1.5"><ImageIconLucide className="w-3.5 h-3.5" /> Product Media Gallery</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {productForm.images?.map((img, i) => (
                      <div key={i} className="relative aspect-square rounded-3xl overflow-hidden group shadow-md border border-gray-100 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                        <img src={img} className="w-full h-full object-cover" alt="Preview" />
                        <button type="button" onClick={() => removeImage(i)} className="absolute top-2 right-2 p-1.5 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg active:scale-75">
                          <X className="w-3 h-3" />
                        </button>
                        {i === 0 && <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-black uppercase rounded-lg shadow-sm">Main</span>}
                      </div>
                    ))}
                    <label className="relative aspect-square border-4 border-dashed border-gray-200 dark:border-gray-700 rounded-3xl flex flex-col items-center justify-center hover:border-indigo-400 hover:bg-indigo-50/10 transition-all cursor-pointer group bg-gray-50/50 dark:bg-gray-900/50">
                        <Plus className="w-10 h-10 text-gray-300 group-hover:text-indigo-400 transition-colors" />
                        <span className="text-[9px] font-black uppercase text-gray-400 group-hover:text-indigo-400 mt-2 tracking-widest">Add Photo</span>
                        <input type="file" multiple accept="image/*" onChange={handleProductImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="space-y-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Product Identity</label>
                      <input type="text" required placeholder="Display Name" className="w-full p-4 rounded-2xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10 transition-all" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Technical Specification</label>
                      <textarea required placeholder="Technical details, material specs, style guides..." className="w-full p-5 rounded-[2rem] border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm h-48 shadow-sm focus:ring-4 focus:ring-indigo-500/10 transition-all leading-relaxed" value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} />
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">List Price (₹)</label>
                        <input type="number" required placeholder="0.00" className="w-full p-4 rounded-2xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10" value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} />
                      </div>
                      <div className="space-y-2 relative">
                        <div className="flex justify-between items-center pr-2 mb-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Discount Price (₹)</label>
                        </div>
                        <div className="relative">
                            <input type="number" placeholder="Optional" className="w-full p-4 rounded-2xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10" value={productForm.discountPrice || ''} onChange={e => setProductForm({...productForm, discountPrice: Number(e.target.value)})} />
                            {calculateDiscount(productForm.price || 0, productForm.discountPrice) > 0 && (
                                <span className="absolute -top-3 -right-2 text-[9px] font-black text-white bg-rose-500 px-2 py-1 rounded-lg shadow-md animate-bounce">
                                    -{calculateDiscount(productForm.price || 0, productForm.discountPrice)}% SAVING
                                </span>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Inventory Level</label>
                        <input type="number" required placeholder="Units" className="w-full p-4 rounded-2xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-500/10" value={productForm.stock || ''} onChange={e => setProductForm({...productForm, stock: Number(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Catalog Section</label>
                        <div className="relative">
                            <select className="w-full p-4 rounded-2xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm font-bold shadow-sm appearance-none cursor-pointer focus:ring-4 focus:ring-indigo-500/10" value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value as any})}>
                                <option value="Men">Men's Selection</option>
                                <option value="Women">Women's Selection</option>
                                <option value="Kids">Kids Collection</option>
                                <option value="Accessories">Essential Accessories</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 flex items-center gap-1.5"><Palette className="w-3.5 h-3.5" /> Variants (Color)</label>
                        <div className="flex gap-3">
                          <input type="text" placeholder="e.g., Onyx Black" className="flex-1 p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm shadow-sm focus:ring-4 focus:ring-indigo-500/10" value={colorInput} onChange={e => setColorInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addColor())} />
                          <button type="button" onClick={addColor} className="px-8 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-black uppercase text-[10px] tracking-widest active:scale-95 hover:shadow-lg transition-all">Inject</button>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {productForm.colors?.map(color => (
                            <span key={color} className="inline-flex items-center gap-2 px-3.5 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 group transition-all hover:border-indigo-400">
                              <div className="w-3 h-3 rounded-full border border-gray-300 shadow-sm" style={{ backgroundColor: color.toLowerCase() }} />
                              {color}
                              <button type="button" onClick={() => removeColor(color)} className="text-gray-400 hover:text-rose-500 transition-colors ml-1"><X className="w-3.5 h-3.5" /></button>
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> Dimensions (Size)</label>
                        <div className="flex gap-3">
                          <input type="text" placeholder="e.g., L / XL / 42" className="flex-1 p-4 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm shadow-sm focus:ring-4 focus:ring-indigo-500/10" value={sizeInput} onChange={e => setSizeInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addSize())} />
                          <button type="button" onClick={addSize} className="px-8 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-black uppercase text-[10px] tracking-widest active:scale-95 hover:shadow-lg transition-all">Inject</button>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {productForm.sizes?.map(size => (
                            <span key={size} className="inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800 transition-all hover:scale-105">
                              {size}
                              <button type="button" onClick={() => removeSize(size)} className="text-indigo-300 hover:text-rose-500 transition-colors ml-1"><X className="w-3.5 h-3.5" /></button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-8 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                  <button type="submit" className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-2xl shadow-indigo-100 dark:shadow-none active:scale-[0.98] flex items-center justify-center gap-4 transition-all hover:bg-indigo-700 hover:shadow-indigo-200">
                    <Package className="w-6 h-6" /> Commit Product to Global Database
                  </button>
                </div>
              </form>
            </div>
          </div>
      )}

      {reviewAgreementUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md overflow-y-auto">
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] w-full max-w-4xl p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown my-auto">
                <div className="flex justify-between items-start mb-10">
                    <div>
                        <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight">KYC Document Audit</h3>
                        <p className="text-[10px] text-indigo-600 font-black mt-1 uppercase tracking-widest">{reviewAgreementUser.name}</p>
                    </div>
                    <button onClick={() => setReviewAgreementUser(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-400" /></button>
                </div>
                <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                        {[
                            { label: 'Aadhaar Front', icon: CreditCard, src: reviewAgreementUser.documents?.aadhaarFront }, 
                            { label: 'Aadhaar Back', icon: CreditCard, src: reviewAgreementUser.documents?.aadhaarBack }
                        ].map((doc, i) => (
                            <div key={i} className="space-y-2">
                                <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center"><doc.icon className="w-3.5 h-3.5 mr-1.5" /> {doc.label}</p>
                                <DocPreview src={doc.src} label={doc.label} />
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6 bg-gray-50/50 dark:bg-gray-900/50 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-inner">
                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2 ml-2"><PenTool className="w-4 h-4 text-indigo-500" /> Authorized Signature</p>
                        <div className="p-10 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex justify-center shadow-inner h-40 group hover:border-indigo-200 transition-all">
                            {reviewAgreementUser.signature ? (
                                <img src={reviewAgreementUser.signature} className="max-h-full object-contain drop-shadow-xl" alt="Signature" />
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center opacity-40">
                                    <AlertCircle className="w-10 h-10 text-gray-300 mb-2" />
                                    <p className="text-gray-400 italic text-[9px] uppercase font-bold tracking-widest">No Signature Recorded</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-8 border-t border-gray-50 dark:border-gray-700">
                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Verification Feedback</p>
                        <textarea className="w-full p-4 border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white rounded-2xl outline-none min-h-[100px] text-sm focus:ring-2 focus:ring-indigo-50" placeholder="Reason for decision..." value={agreementNote} onChange={e => setAgreementNote(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => confirmAgreementStatus('APPROVED')} className="py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all">Verify & Approve</button>
                        <button onClick={() => confirmAgreementStatus('REJECTED')} className="py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl transition-all">Reject Docs</button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {editingUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md overflow-y-auto">
              <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] w-full max-w-2xl p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown my-auto">
                  <div className="flex justify-between items-start mb-8">
                      <div>
                          <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight">Edit Profile</h3>
                          <p className="text-[10px] text-indigo-600 uppercase tracking-[0.2em] font-black mt-1">User ID: {editingUser.id}</p>
                      </div>
                      <button onClick={() => setEditingUser(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"><X className="w-6 h-6" /></button>
                  </div>
                  <form onSubmit={handleEditUserSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Full Name</label>
                              <input type="text" required className="w-full mt-1 p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm" value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} />
                          </div>
                          <div>
                              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Email Address</label>
                              <input type="email" required className="w-full mt-1 p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm" value={editingUser.email} onChange={e => setEditingUser({...editingUser, email: e.target.value})} />
                          </div>
                          <div>
                              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Access Role</label>
                              <select className="w-full mt-1 p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm" value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value as Role})}>
                                  <option value={Role.ADMIN}>ADMIN</option>
                                  <option value={Role.SALES}>SALES</option>
                                  <option value={Role.USER}>USER</option>
                              </select>
                          </div>
                      </div>
                      <div className="pt-4">
                          <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl transition-all active:scale-95">Update Profile</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
