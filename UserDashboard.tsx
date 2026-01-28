
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useStore } from '../store';
import { LeadStatus, PaymentStatus, User, Product, PaymentMethod, Order, PlanType, BankAccount, Review, Task, Lead } from '../types';
import { 
  UserPlus, IndianRupee, FileText, CheckCircle, XCircle,
  AlertTriangle, AlertCircle, Send, File, Download, FileDown,
  ArrowDownLeft, ArrowUpRight, Edit2, Camera, X, Save, Eye, PenTool, Eraser,
  Copy, MessageSquare, MessageCircle, Share2, Twitter, Mail, Clock, Calendar, Bell,
  Globe, HelpCircle, Info, Link as LinkIcon, ExternalLink, ShoppingBag, Grid, List as ListIcon, Search, Tag, Instagram, Ghost, Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Lock, FileCheck, Palette, ChevronLeft, ChevronRight, ShoppingCart, Trash2, Plus, Minus, Ticket, Share, Home, CreditCard, Smartphone, Building, Truck, Star, ShieldCheck, Landmark,
  Layers, Check, User as UserIcon, Zap, ZapOff, Hash, FileUp, ArrowRight, RefreshCcw, CheckSquare, Square, ListTodo, Filter, MapPin, BadgeCheck, MapPinned, Award, ScrollText, CalendarDays, History, ListChecks, Target, ChevronDown, Bot, Loader2, Play, Pause, Mic, Linkedin, Settings2, BadgeInfo, Map, Navigation, Shield, ShieldAlert, FileOutput
} from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const ProductSlideshow = ({ images, autoPlay = true }: { images: string[], autoPlay?: boolean }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || !images || images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3500); 
    return () => clearInterval(interval);
  }, [autoPlay, images]);

  if (!images || images.length === 0) return <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400"><ShoppingBag className="w-8 h-8" /></div>;

  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="relative w-full h-full group overflow-hidden bg-white dark:bg-gray-800">
      <img key={currentIndex} src={images[currentIndex]} className="w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-110" alt="Product" />
      {images.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/40 z-20">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/40 z-20">
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
};

export const UserDashboard = () => {
  const { 
    currentUser, leads, addLead, payments, agreement, products, addTask, toggleTask, deleteTask, tasks,
    switchPlan, signAgreement, updateUserProfile, pushNotification, addBankAccount
  } = useStore();
  
  const [activeView, setActiveView] = useState<'dashboard' | 'catalog' | 'tasks' | 'earnings' | 'plans' | 'profile'>('dashboard');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isSigningModalOpen, setIsSigningModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  
  // Advanced Search & Pagination States
  const [ledgerSearchName, setLedgerSearchName] = useState('');
  const [ledgerSearchEmail, setLedgerSearchEmail] = useState('');
  const [ledgerSearchStatus, setLedgerSearchStatus] = useState<string>('All');
  const [ledgerSearchDateStart, setLedgerSearchDateStart] = useState('');
  const [ledgerSearchDateEnd, setLedgerSearchDateEnd] = useState('');
  const [ledgerSearchRefId, setLedgerSearchRefId] = useState('');
  const [pageSize, setPageSize] = useState<number>(5);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Bank States
  const [isAddingBank, setIsAddingBank] = useState(false);
  const [bankForm, setBankForm] = useState<Omit<BankAccount, 'id'>>({
    bankName: '',
    accountHolder: currentUser?.name || '',
    accountNumber: '',
    ifsc: '',
    isPrimary: true
  });

  // Profile Edit States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    avatar: currentUser?.avatar || '',
    mobile: currentUser?.mobile || '',
    whatsapp: currentUser?.whatsapp || '',
    address: currentUser?.address || '',
    city: currentUser?.city || '',
    state: currentUser?.state || '',
    pincode: currentUser?.pincode || ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        avatar: currentUser.avatar || '',
        mobile: currentUser.mobile || '',
        whatsapp: currentUser.whatsapp || '',
        address: currentUser.address || '',
        city: currentUser.city || '',
        state: currentUser.state || '',
        pincode: currentUser.pincode || ''
      });
      setBankForm(prev => ({ ...prev, accountHolder: currentUser.name }));
    }
  }, [currentUser]);

  // Signature Pad State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Referral Form State
  const [referralForm, setReferralForm] = useState({
    name: '',
    email: '',
    mobile: '',
    whatsapp: '',
    notes: ''
  });

  const isVerified = currentUser?.agreementStatus === 'APPROVED';
  const isRejected = currentUser?.agreementStatus === 'REJECTED';
  
  const myLeadsFiltered = useMemo(() => {
    return leads.filter(l => l.referrerId === currentUser?.id)
      .filter(l => !ledgerSearchName || l.name.toLowerCase().includes(ledgerSearchName.toLowerCase()))
      .filter(l => !ledgerSearchEmail || l.email.toLowerCase().includes(ledgerSearchEmail.toLowerCase()))
      .filter(l => !ledgerSearchRefId || l.id.toLowerCase().includes(ledgerSearchRefId.toLowerCase()))
      .filter(l => ledgerSearchStatus === 'All' || l.status === ledgerSearchStatus)
      .filter(l => {
        if (!ledgerSearchDateStart) return true;
        return new Date(l.createdAt) >= new Date(ledgerSearchDateStart);
      })
      .filter(l => {
        if (!ledgerSearchDateEnd) return true;
        const endDate = new Date(ledgerSearchDateEnd);
        endDate.setHours(23, 59, 59, 999);
        return new Date(l.createdAt) <= endDate;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [leads, currentUser?.id, ledgerSearchName, ledgerSearchEmail, ledgerSearchStatus, ledgerSearchDateStart, ledgerSearchDateEnd, ledgerSearchRefId]);

  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return myLeadsFiltered.slice(startIndex, startIndex + pageSize);
  }, [myLeadsFiltered, currentPage, pageSize]);

  const totalPages = Math.ceil(myLeadsFiltered.length / pageSize);

  const myEarnings = useMemo(() => {
    return payments.filter(p => p.userId === currentUser?.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments, currentUser?.id]);

  const totalCredits = myEarnings.filter(p => p.status === PaymentStatus.SUCCESSFUL && p.type === 'CREDIT').reduce((sum, p) => sum + p.amount, 0);
  const totalDebits = myEarnings.filter(p => p.status === PaymentStatus.SUCCESSFUL && p.type === 'DEBIT').reduce((sum, p) => sum + p.amount, 0);
  const netBalance = totalCredits - totalDebits;

  const userTasks = useMemo(() => tasks.filter(t => t.userId === currentUser?.id), [tasks, currentUser?.id]);
  const activeTasksCount = userTasks.filter(t => !t.completed).length;

  const togglePlayback = (lead: Lead) => {
    if (!lead.recordingUrl) return;
    if (activeAudioId === lead.id) {
        audioRef.current?.pause();
        setActiveAudioId(null);
    } else {
        if (audioRef.current) {
            audioRef.current.src = lead.recordingUrl;
            audioRef.current.play();
            setActiveAudioId(lead.id);
        }
    }
  };

  const handleDownloadAgreement = () => {
    if (!currentUser) return;
    const doc = new jsPDF();
    const isApproved = currentUser.agreementStatus === 'APPROVED';
    const hasSignature = !!currentUser.signature && currentUser.signature.length > 100;
    
    // Document Header Styling
    doc.setFontSize(22);
    doc.setTextColor(isApproved ? 79 : 100, isApproved ? 70 : 100, isApproved ? 229 : 100); 
    doc.text("TRUE VISION SALES", 105, 25, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55); 
    const docTitle = isApproved ? (agreement?.title || "Partnership Agreement").toUpperCase() : `DRAFT: ${(agreement?.title || "Partnership Agreement").toUpperCase()}`;
    doc.text(docTitle, 105, 35, { align: 'center' });

    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128); 
    doc.text(`Document Ref: ${agreement?.id || 'TV-MASTER-001'}`, 20, 45);
    doc.text(`Generated Date: ${new Date().toLocaleString()}`, 20, 50);
    doc.text(`Partner ID: ${currentUser.id}`, 20, 55);
    
    doc.setDrawColor(229, 231, 235);
    doc.line(20, 60, 190, 60);

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    const rawContent = agreement?.content?.replace(/{{USER_NAME}}/g, currentUser.name) || 
      "This document outlines the standard partnership terms and conditions for True Vision Sales partners. It constitutes a legally binding agreement once signed and verified.";
    
    const splitContent = doc.splitTextToSize(rawContent, 170);
    let currentY = 70;
    const lineHeight = 6;
    const pageHeight = doc.internal.pageSize.height;

    splitContent.forEach((line: string) => {
        if (currentY > pageHeight - 40) {
            doc.addPage();
            currentY = 25;
        }
        doc.text(line, 20, currentY);
        currentY += lineHeight;
    });

    // Signature Area
    if (currentY > pageHeight - 80) {
        doc.addPage();
        currentY = 25;
    } else {
        currentY += 15;
    }

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text("AUTHORIZED SIGNATORY (TV)", 20, currentY);
    if (agreement?.adminSignature && agreement.adminSignature.length > 100) {
        doc.addImage(agreement.adminSignature, 'PNG', 20, currentY + 5, 50, 20);
    } else {
        doc.setFont('helvetica', 'italic');
        doc.text("(Digital Seal Pending)", 20, currentY + 15);
    }

    doc.setFont('helvetica', 'bold');
    doc.text("PARTNER SIGNATURE", 120, currentY);
    
    // NAME FIRST
    doc.setFont('helvetica', 'normal');
    doc.text(currentUser.name, 120, currentY + 8);
    
    // SIGNATURE BELOW NAME
    if (hasSignature) {
        doc.addImage(currentUser.signature!, 'PNG', 120, currentY + 12, 50, 20);
    } else {
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(200, 50, 50);
        doc.text("(NOT SIGNED)", 120, currentY + 15);
    }

    doc.save(`Certified_Agreement_${currentUser.id}.pdf`);
    pushNotification(currentUser.id, 'Dossier Downloaded', 'Your agreement PDF has been generated successfully.', 'system');
  };

  const handleExportStatement = () => {
      if (!currentUser) return;
      if (myEarnings.length === 0) {
          alert("No financial records found to export.");
          return;
      }
      
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229);
      doc.text("TRUE VISION SALES", 14, 22);
      
      doc.setFontSize(14);
      doc.setTextColor(31, 41, 55);
      doc.text("CERTIFIED FINANCIAL STATEMENT", 14, 32);
      
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(`Partner: ${currentUser.name}`, 14, 42);
      doc.text(`ID: ${currentUser.id}`, 14, 47);
      doc.text(`Period: Records up to ${new Date().toLocaleDateString()}`, 14, 52);
      doc.text(`Wallet Balance: INR ${netBalance.toLocaleString()}`, 14, 57);
      
      const tableData = myEarnings.map(txn => [
          new Date(txn.date).toLocaleString(),
          txn.description,
          txn.type,
          txn.status,
          `INR ${txn.amount.toLocaleString()}`
      ]);

      autoTable(doc, {
          startY: 65,
          head: [['Timestamp', 'Description', 'Category', 'Status', 'Amount']],
          body: tableData,
          theme: 'striped',
          headStyles: { fillColor: [79, 70, 229], fontSize: 9, fontStyle: 'bold' },
          bodyStyles: { fontSize: 8 },
          alternateRowStyles: { fillColor: [249, 250, 251] }
      });

      const finalY = (doc as any).lastAutoTable?.finalY || 150;
      const spacing = 15;
      
      doc.setFontSize(10);
      doc.setTextColor(31, 41, 55);
      doc.text("Closing Statement Summary", 14, finalY + spacing);
      doc.setFontSize(8);
      doc.text(`Total Credits: INR ${totalCredits.toLocaleString()}`, 14, finalY + spacing + 7);
      doc.text(`Total Debits: INR ${totalDebits.toLocaleString()}`, 14, finalY + spacing + 12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Net Portfolio Value: INR ${netBalance.toLocaleString()}`, 14, finalY + spacing + 17);
      
      doc.save(`Statement_${currentUser.id}_${Date.now()}.pdf`);
      pushNotification(currentUser.id, 'Statement Exported', 'Financial records archived to PDF.', 'system');
  };

  const getCoordinates = (event: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = event.clientX || (event.touches && event.touches[0].clientX);
    const clientY = event.clientY || (event.touches && event.touches[0].clientY);
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e: any) => {
    e.preventDefault();
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const point = getCoordinates(e);
    if (ctx) {
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
      lastPoint.current = point;
    }
  };

  const draw = (e: any) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const point = getCoordinates(e);
    if (ctx && lastPoint.current) {
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      lastPoint.current = point;
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSignAgreement = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const signatureData = canvas.toDataURL('image/png');
    signAgreement(signatureData);
    setIsSigningModalOpen(false);
    pushNotification(currentUser?.id || '', 'Agreement Signed', 'Your partnership agreement is now under review.', 'system');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle);
      setNewTaskTitle('');
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferralSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);
      if (!isVerified) {
          setFormError("Verification required before lead submission protocol can be authorized.");
          return;
      }
      if (!currentUser) return;
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(referralForm.email)) {
          setFormError("Unauthorized Protocol: Invalid Email Format.");
          return;
      }
      if (!/^[0-9]{10}$/.test(referralForm.mobile)) {
          setFormError("Mobile number must be 10 digits.");
          return;
      }
      if (!/^[0-9]{10}$/.test(referralForm.whatsapp)) {
          setFormError("WhatsApp number must be exactly 10 digits.");
          return;
      }

      // Global Duplicate Detection
      const isDuplicate = leads.some(l => 
          l.email.toLowerCase() === referralForm.email.toLowerCase() ||
          l.mobile === referralForm.mobile ||
          l.whatsapp === referralForm.whatsapp
      );

      if (isDuplicate) {
          setFormError("Duplicate Entry Detected: A lead with this Email, Mobile, or WhatsApp already exists in the global database.");
          return;
      }

      addLead({ ...referralForm, referrerId: currentUser.id });
      alert("Referral protocol successfully indexed.");
      setReferralForm({ name: '', email: '', mobile: '', whatsapp: '', notes: '' });
  };

  const handleProfileSave = () => {
    if (!currentUser) return;
    updateUserProfile(currentUser.id, profileForm);
    setIsEditingProfile(false);
    pushNotification(currentUser.id, 'Identity Updated', 'Your profile logs have been synchronized.', 'system');
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic formatting/validation
    if (bankForm.accountNumber.length < 9) {
        alert("Invalid Account Number Protocol.");
        return;
    }
    if (bankForm.ifsc.length !== 11) {
        alert("IFSC Protocol must be exactly 11 characters.");
        return;
    }

    addBankAccount(bankForm);
    setIsAddingBank(false);
    setBankForm({
        bankName: '',
        accountHolder: currentUser?.name || '',
        accountNumber: '',
        ifsc: '',
        isPrimary: false
    });
    pushNotification(currentUser?.id || '', 'Bank Node Indexed', 'New settlement account has been added to your dossier.', 'system');
  };

  const handleWithdrawalRequest = () => {
      if (!currentUser?.bankAccounts || currentUser.bankAccounts.length === 0) {
          alert("Error: No Settlement Node detected. Please index a bank account first.");
          setIsAddingBank(true);
          return;
      }
      if (netBalance <= 0) {
          alert("Unauthorized Protocol: Insufficient portfolio value for withdrawal.");
          return;
      }
      alert(`Withdrawal request for ₹${netBalance.toLocaleString()} initiated. Processing via primary node.`);
  };

  const clearFilters = () => {
    setLedgerSearchName('');
    setLedgerSearchEmail('');
    setLedgerSearchStatus('All');
    setLedgerSearchDateStart('');
    setLedgerSearchDateEnd('');
    setLedgerSearchRefId('');
    setCurrentPage(1);
  };

  const onboardingSteps = [
    { id: 1, label: 'Registration', completed: true, icon: UserIcon },
    { id: 2, label: 'Documents', completed: !!(currentUser?.documents?.aadhaarFront), icon: FileUp },
    { id: 3, label: 'Agreement', completed: !!(currentUser?.hasSignedAgreement && !isRejected), icon: PenTool },
    { id: 4, label: 'Verified', completed: !!isVerified, icon: CheckCircle },
  ];

  return (
    <div className="space-y-6 md:space-y-8 w-full max-w-full overflow-hidden pb-12 animate-fadeIn relative">
      <audio ref={audioRef} onEnded={() => setActiveAudioId(null)} className="hidden" />
      <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
      
      {/* Dynamic View Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 px-1">
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1.5 rounded-2xl w-full sm:w-fit shadow-inner overflow-x-auto no-scrollbar">
              {[
                  { id: 'dashboard', label: 'Overview', icon: Grid },
                  { id: 'catalog', label: 'Inventory', icon: ShoppingBag },
                  { id: 'tasks', label: 'Queue', icon: ListTodo },
                  { id: 'plans', label: 'Rank', icon: Star },
                  { id: 'earnings', label: 'Finance', icon: Wallet },
                  { id: 'profile', label: 'Profile', icon: UserIcon },
              ].map(item => (
                <button 
                    key={item.id} 
                    onClick={() => setActiveView(item.id as any)} 
                    className={`flex items-center gap-2 px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeView === item.id ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-600'}`}
                >
                    <item.icon className="w-3.5 h-3.5" /> {item.label}
                </button>
              ))}
          </div>
      </div>

      <div className="px-1 w-full">
            {activeView === 'dashboard' && (
                <div className="space-y-8 animate-slideUp">
                  
                  {/* Summary Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div onClick={() => setActiveView('earnings')} className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm cursor-pointer hover:shadow-lg transition-all group">
                          <div className="flex items-center justify-between mb-4">
                              <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Net Wallet</p>
                              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform"><Wallet className="w-4 h-4" /></div>
                          </div>
                          <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{netBalance.toLocaleString()}</h3>
                      </div>
                      <div onClick={() => setActiveView('plans')} className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-xl text-white cursor-pointer hover:bg-indigo-700 transition-all group relative overflow-hidden">
                          <Star className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-125 transition-transform" />
                          <div className="flex items-center justify-between mb-4 relative z-10">
                              <p className="text-[9px] font-black uppercase opacity-60 tracking-widest">Rank</p>
                              <Award className="w-4 h-4 opacity-60" />
                          </div>
                          <h3 className="text-2xl font-black uppercase tracking-tight relative z-10">{currentUser?.activePlan || 'Standard'}</h3>
                      </div>
                      <div onClick={() => setActiveView('tasks')} className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm cursor-pointer hover:shadow-lg transition-all group">
                          <div className="flex items-center justify-between mb-4">
                              <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Active Queue</p>
                              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl group-hover:scale-110 transition-transform"><ListTodo className="w-4 h-4" /></div>
                          </div>
                          <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{activeTasksCount} Tasks</h3>
                      </div>
                      
                      {/* Legal Protocol Card */}
                      <div className={`p-8 rounded-[2.5rem] shadow-sm border transition-all group ${isVerified ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700' : isRejected ? 'bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900 shadow-rose-100' : currentUser?.hasSignedAgreement ? 'bg-indigo-50/30 border-indigo-100' : 'bg-rose-50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900 animate-pulse'}`}>
                          <div className="flex items-center justify-between mb-4">
                              <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Legal Status</p>
                              {isVerified ? (
                                  <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl"><BadgeCheck className="w-4 h-4" /></div>
                              ) : isRejected ? (
                                  <div className="p-2 bg-rose-100 text-rose-600 rounded-xl animate-bounce"><XCircle className="w-4 h-4" /></div>
                              ) : (
                                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><PenTool className="w-4 h-4" /></div>
                              )}
                          </div>
                          {isVerified ? (
                              <div className="space-y-4">
                                  <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Certified</h3>
                                  <button onClick={handleDownloadAgreement} className="w-full py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-[8px] font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800 flex items-center justify-center gap-2 hover:bg-indigo-100 transition-all"><FileDown className="w-3 h-3" /> Download PDF</button>
                              </div>
                          ) : isRejected ? (
                              <div className="space-y-4">
                                  <h3 className="text-xl font-black text-rose-600 uppercase tracking-tight">Audit Deficit</h3>
                                  <p className="text-[8px] font-bold text-rose-500 uppercase leading-tight bg-white dark:bg-gray-900 p-2 rounded-lg border border-rose-100">Fix: {currentUser?.agreementNotes || 'Check credentials'}</p>
                                  <button onClick={() => setIsSigningModalOpen(true)} className="w-full py-2 bg-rose-600 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"><RefreshCcw className="w-3 h-3" /> Repeat Protocol</button>
                              </div>
                          ) : (
                              <div className="space-y-4">
                                  <h3 className="text-xl font-black text-indigo-600 uppercase tracking-tight">{currentUser?.hasSignedAgreement ? 'Reviewing' : 'Sign Pending'}</h3>
                                  <button onClick={() => setIsSigningModalOpen(true)} className="w-full py-2 bg-indigo-600 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"><PenTool className="w-3.5 h-3.5" /> {currentUser?.hasSignedAgreement ? 'View Dossier' : 'Execute Now'}</button>
                              </div>
                          )}
                      </div>
                  </div>

                  {/* Onboarding Banner */}
                  {!isVerified && (
                    <div className="bg-white dark:bg-gray-800 rounded-[3rem] p-8 md:p-12 border border-indigo-100 dark:border-indigo-900/30 shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
                      <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
                        <div className="text-center md:text-left">
                           <h3 className="text-2xl font-black uppercase tracking-tight text-gray-900 dark:text-white mb-2">Onboarding Roadmap</h3>
                           <p className="text-xs text-gray-500 font-medium">Complete verification to activate payout gateway.</p>
                           {isRejected && <div className="mt-4 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-rose-100 inline-block animate-shake">Discrepancy: {currentUser?.agreementNotes}</div>}
                        </div>
                        <div className="flex-1 max-w-2xl w-full">
                            <div className="grid grid-cols-4 gap-4">
                                {onboardingSteps.map((step) => (
                                    <div key={step.id} className="flex flex-col items-center">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step.completed ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'} ${isRejected && step.id === 3 ? 'bg-rose-100 text-rose-500 ring-4 ring-rose-50' : ''}`}>
                                            {step.completed ? <Check className="w-6 h-6" /> : isRejected && step.id === 3 ? <AlertTriangle className="w-6 h-6" /> : <step.icon className="w-6 h-6" />}
                                        </div>
                                        <span className={`text-[8px] font-black uppercase mt-3 tracking-widest ${step.completed ? 'text-emerald-600' : isRejected && step.id === 3 ? 'text-rose-600' : 'text-gray-400'}`}>{step.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
                      <div className={`flex-1 p-10 md:p-14 relative ${!isVerified ? 'opacity-40 pointer-events-none' : ''}`}>
                          <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-12">
                              <div>
                                <h3 className="text-2xl font-black uppercase tracking-tight text-gray-900 dark:text-white mb-2 flex items-center gap-3"><Send className="w-6 h-6 text-indigo-600" /> Referral Terminal</h3>
                                <p className="text-xs text-gray-500 font-medium">Inject prospect details into the pipeline.</p>
                              </div>
                          </div>

                          <form onSubmit={handleReferralSubmit} className="space-y-8">
                              {formError && (
                                  <div className="p-4 bg-rose-50 dark:bg-rose-900/30 border border-rose-100 dark:border-rose-800 rounded-2xl flex items-start gap-3 animate-shake">
                                      <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                                      <p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-tight">{formError}</p>
                                  </div>
                              )}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Full Name</label>
                                    <input type="text" required className="w-full p-5 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner" value={referralForm.name} onChange={e => setReferralForm({...referralForm, name: e.target.value})} placeholder="Prospect Identity" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Email ID</label>
                                    <input type="email" required className="w-full p-5 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner" value={referralForm.email} onChange={e => setReferralForm({...referralForm, email: e.target.value})} placeholder="prospect@mail.com" />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Mobile No.</label>
                                    <input type="tel" required className="w-full p-5 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner" value={referralForm.mobile} onChange={e => setReferralForm({...referralForm, mobile: e.target.value})} placeholder="10-digit mobile" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">WhatsApp</label>
                                    <input type="tel" required className="w-full p-5 rounded-2xl border dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner" value={referralForm.whatsapp} onChange={e => setReferralForm({...referralForm, whatsapp: e.target.value})} placeholder="10-digit WhatsApp" />
                                </div>
                              </div>
                              <button type="submit" className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:bg-indigo-700 active:scale-95 transition-all">Deploy Lead Referral</button>
                          </form>

                          {!isVerified && (
                             <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-10 bg-gray-50/10 backdrop-blur-[2px]">
                                <div className="w-20 h-20 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-xl mb-6"><Lock className="w-10 h-10 text-rose-500" /></div>
                                <h4 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Terminal Offline</h4>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Identity verification required</p>
                             </div>
                          )}
                      </div>
                  </div>

                  {/* Ledger */}
                  {isVerified && (
                  <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col mt-4">
                      <div className="p-8 border-b border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-900/30 space-y-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 dark:text-gray-200">System Referral Ledger</h3>
                              <div className="flex items-center gap-4">
                                <button 
                                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)} 
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${showAdvancedFilters ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-gray-700 text-gray-500 border dark:border-gray-600'}`}
                                >
                                    <Filter className="w-3.5 h-3.5" /> {showAdvancedFilters ? 'Hide Filters' : 'Advanced Search'}
                                </button>
                                <select 
                                    className="bg-white dark:bg-gray-700 border dark:border-gray-600 rounded-xl px-4 py-2 text-[10px] font-black uppercase outline-none shadow-sm cursor-pointer"
                                    value={pageSize}
                                    onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                                >
                                    <option value={5}>Show 5</option>
                                    <option value={50}>Show 50</option>
                                    <option value={100}>Show 100</option>
                                </select>
                              </div>
                          </div>

                          {showAdvancedFilters && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 animate-slideDown p-4 bg-white dark:bg-gray-800 rounded-3xl border border-indigo-50 dark:border-gray-700 shadow-inner">
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">Name</label><input placeholder="Search..." className="w-full bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchName} onChange={e => { setLedgerSearchName(e.target.value); setCurrentPage(1); }} /></div>
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">Email</label><input placeholder="Search..." className="w-full bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchEmail} onChange={e => { setLedgerSearchEmail(e.target.value); setCurrentPage(1); }} /></div>
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">Status</label><select className="w-full bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchStatus} onChange={e => { setLedgerSearchStatus(e.target.value); setCurrentPage(1); }}><option value="All">All Statuses</option>{Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">Start Date</label><input type="date" className="w-full bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchDateStart} onChange={e => { setLedgerSearchDateStart(e.target.value); setCurrentPage(1); }} /></div>
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">End Date</label><input type="date" className="w-full bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchDateEnd} onChange={e => { setLedgerSearchDateEnd(e.target.value); setCurrentPage(1); }} /></div>
                                  <div className="space-y-1.5"><label className="text-[8px] font-black uppercase text-gray-400 ml-1 tracking-widest">Ref ID</label><div className="flex gap-2"><input placeholder="ID..." className="flex-1 bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 rounded-xl pl-3 pr-3 py-2 text-[10px] font-bold outline-none" value={ledgerSearchRefId} onChange={e => { setLedgerSearchRefId(e.target.value); setCurrentPage(1); }} /><button onClick={clearFilters} className="p-2 text-rose-500"><RefreshCcw className="w-4 h-4" /></button></div></div>
                              </div>
                          )}
                      </div>
                      <div className="overflow-x-auto">
                          <table className="w-full text-left min-w-[1000px]">
                              <thead className="bg-gray-50 dark:bg-gray-900 text-[8px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest border-b dark:border-gray-800">
                                  <tr><th className="px-8 py-5">Prospect Identity</th><th className="px-8 py-5">Ref ID</th><th className="px-8 py-5">Status</th><th className="px-8 py-5 text-center">Interaction</th><th className="px-8 py-5 text-right">Indexed Date</th></tr>
                              </thead>
                              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                  {paginatedLeads.map(lead => (
                                      <tr key={lead.id} className="text-[11px] hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                          <td className="px-8 py-5"><p className="font-black uppercase text-gray-900 dark:text-white mb-1 leading-none tracking-tight">{lead.name}</p><p className="text-[9px] text-gray-400 font-mono">{lead.email}</p></td>
                                          <td className="px-8 py-5 font-mono text-[9px] text-gray-400">{lead.id}</td>
                                          <td className="px-8 py-5"><span className={`px-2.5 py-1 rounded text-[8px] font-black uppercase border ${lead.status === 'Successful' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-600 border-gray-100'}`}>{lead.status}</span></td>
                                          <td className="px-8 py-5 text-center">
                                            {lead.recordingUrl ? <button onClick={() => togglePlayback(lead)} className={`p-2 rounded-xl ${activeAudioId === lead.id ? 'bg-indigo-600 text-white animate-pulse' : 'bg-indigo-50 text-indigo-600'}`}>{activeAudioId === lead.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button> : <span className="text-[8px] font-black uppercase text-gray-300 italic">No Proof</span>}
                                          </td>
                                          <td className="px-8 py-5 text-right text-gray-400 font-mono">{new Date(lead.createdAt).toLocaleDateString()}</td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                      {totalPages > 1 && (
                        <div className="p-6 border-t dark:border-gray-700 bg-gray-50/20 dark:bg-gray-900/20 flex items-center justify-between">
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Page {currentPage} of {totalPages}</p>
                            <div className="flex gap-2">
                                <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="p-2 bg-white dark:bg-gray-700 border rounded-xl text-gray-400 disabled:opacity-30 transition-all"><ChevronLeft className="w-4 h-4" /></button>
                                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="p-2 bg-white dark:bg-gray-700 border rounded-xl text-gray-400 disabled:opacity-30 transition-all"><ChevronRight className="w-4 h-4" /></button>
                            </div>
                        </div>
                      )}
                  </div>
                  )}
                </div>
            )}

            {activeView === 'catalog' && (
                <div className="space-y-10 animate-slideUp">
                    <div className="flex justify-between items-center"><h2 className="text-2xl font-black uppercase dark:text-white tracking-tight">Master Catalog</h2></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {products.filter(p => p.status === 'Active').map(p => (
                            <div key={p.id} className="bg-white dark:bg-gray-800 rounded-[2.5rem] border dark:border-gray-700 overflow-hidden shadow-sm flex flex-col group transition-all hover:shadow-2xl hover:-translate-y-2 duration-500">
                                <div className="aspect-[3/4] relative border-b dark:border-gray-700"><ProductSlideshow images={p.images || [p.image]} /></div>
                                <div className="p-8 flex flex-col flex-1">
                                    <h3 className="font-black text-xl text-gray-900 dark:text-white mb-2 uppercase tracking-tighter">{p.name}</h3>
                                    <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{p.price.toLocaleString()}</p>
                                    <button className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all"><ShoppingCart className="w-5 h-5" /> Buy Selection</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeView === 'tasks' && (
                <div className="space-y-8 max-w-4xl mx-auto animate-slideUp">
                    <div className="bg-white dark:bg-gray-800 p-10 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm">
                        <h2 className="text-2xl font-black uppercase dark:text-white mb-8 tracking-tight">Daily Protocol Queue</h2>
                        <form onSubmit={handleAddTask} className="flex gap-3 mb-12">
                            <input type="text" placeholder="Inject new task..." className="flex-1 p-5 rounded-2xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 dark:text-white font-bold outline-none shadow-inner" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} />
                            <button type="submit" className="px-10 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95">Add</button>
                        </form>
                        <div className="space-y-4">
                            {userTasks.map(task => (
                                <div key={task.id} className="group flex items-center justify-between p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-transparent hover:border-indigo-100 transition-all">
                                    <div className="flex items-center gap-5">
                                        <button onClick={() => toggleTask(task.id)} className={`p-2 rounded-xl border-2 transition-all ${task.completed ? 'bg-emerald-50 border-emerald-500 text-white' : 'border-gray-200 dark:border-gray-700'}`}>
                                            {task.completed ? <Check className="w-4 h-4" /> : <div className="w-4 h-4" />}
                                        </button>
                                        <span className={`text-sm font-bold tracking-tight ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'}`}>{task.title}</span>
                                    </div>
                                    <button onClick={() => deleteTask(task.id)} className="p-2 text-gray-300 hover:text-rose-500 transition-colors"><Trash2 className="w-5 h-5" /></button>
                                </div>
                            ))}
                            {userTasks.length === 0 && <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4"><ListTodo className="w-16 h-16" /><p className="font-black uppercase text-[10px] tracking-[0.4em]">Queue Clear</p></div>}
                        </div>
                    </div>
                </div>
            )}

            {activeView === 'earnings' && (
                <div className="space-y-8 animate-slideUp">
                    {/* Finance Summary Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm"><p className="text-[9px] font-black uppercase text-gray-400 mb-1 tracking-widest">Credits</p><h3 className="text-3xl font-black text-emerald-600">₹{totalCredits.toLocaleString()}</h3></div>
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm"><p className="text-[9px] font-black uppercase text-gray-400 mb-1 tracking-widest">Withdrawals</p><h3 className="text-3xl font-black text-rose-600">₹{totalDebits.toLocaleString()}</h3></div>
                        <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl flex items-center justify-between group overflow-hidden relative">
                            <Zap className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-125 transition-transform" />
                            <div className="relative z-10"><p className="text-[9px] font-black uppercase opacity-60 mb-1 tracking-widest">Available Funds</p><h3 className="text-3xl font-black">₹{netBalance.toLocaleString()}</h3></div>
                            <button 
                                onClick={handleWithdrawalRequest}
                                className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-[9px] font-black uppercase tracking-widest backdrop-blur-md transition-all active:scale-95 shadow-lg border border-white/10"
                            >
                                Withdraw
                            </button>
                        </div>
                    </div>

                    {/* Settlement Nodes Section */}
                    <div className="bg-white dark:bg-gray-800 p-8 md:p-10 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h3 className="text-xl font-black uppercase dark:text-white tracking-tight flex items-center gap-3">
                                    <Landmark className="w-6 h-6 text-indigo-600" /> Settlement Nodes
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Index your banking credentials for digital settlement.</p>
                            </div>
                            <button 
                                onClick={() => setIsAddingBank(true)}
                                className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center gap-2 hover:bg-indigo-700 transition-all active:scale-95"
                            >
                                <Plus className="w-4 h-4" /> Index New Node
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {currentUser?.bankAccounts?.map((account) => (
                                <div key={account.id} className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-[2rem] border border-gray-100 dark:border-gray-700 relative overflow-hidden group transition-all hover:border-indigo-200">
                                    {account.isPrimary && (
                                        <div className="absolute top-4 right-4 bg-emerald-500 text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg">Primary</div>
                                    )}
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm text-indigo-600"><Building className="w-5 h-5" /></div>
                                        <div>
                                            <h4 className="font-black text-sm text-gray-900 dark:text-white uppercase tracking-tight leading-none">{account.bankName}</h4>
                                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">Terminal Active</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest mb-1">Account Holder</p>
                                            <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">{account.accountHolder}</p>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <div>
                                                <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest mb-1">A/C Number</p>
                                                <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono">•••• {account.accountNumber.slice(-4)}</p>
                                            </div>
                                            <div>
                                                <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest mb-1">IFSC Pulse</p>
                                                <p className="text-xs font-bold text-gray-700 dark:text-gray-300 font-mono">{account.ifsc}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {(!currentUser?.bankAccounts || currentUser.bankAccounts.length === 0) && (
                                <div className="md:col-span-3 py-16 flex flex-col items-center justify-center text-center bg-gray-50/50 dark:bg-gray-900/30 rounded-[2.5rem] border-2 border-dashed border-gray-200 dark:border-gray-800">
                                    <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center text-gray-300 mb-4 shadow-sm"><ZapOff className="w-8 h-8" /></div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">No Settlement Nodes Indexed</p>
                                    <button 
                                        onClick={() => setIsAddingBank(true)}
                                        className="mt-6 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:underline"
                                    >
                                        Initialize Protocol
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center bg-gray-50/30 dark:bg-gray-900/30">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-700 dark:text-gray-200">Financial Ledger</h3>
                            <button 
                                onClick={handleExportStatement}
                                className="flex items-center gap-2 text-[9px] font-black uppercase text-indigo-600 hover:underline transition-all"
                            >
                                <Download className="w-3.5 h-3.5" /> Statement Export
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[700px]">
                                <thead className="bg-gray-50 dark:bg-gray-900 text-[8px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest">
                                    <tr><th className="px-8 py-5">Txn Description</th><th className="px-8 py-5">Category</th><th className="px-8 py-5 text-right">Value</th><th className="px-8 py-5 text-right">Timestamp</th></tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                    {myEarnings.map(txn => (
                                        <tr key={txn.id} className="text-[11px] hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                                            <td className="px-8 py-5 font-bold text-gray-900 dark:text-white uppercase tracking-tight">{txn.description}</td>
                                            <td className="px-8 py-5"><span className={`px-2.5 py-1 rounded text-[8px] font-black uppercase border ${txn.type === 'CREDIT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>{txn.type}</span></td>
                                            <td className={`px-8 py-5 text-right font-black ${txn.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>₹{txn.amount.toLocaleString()}</td>
                                            <td className="px-8 py-5 text-right text-gray-400 font-mono">{new Date(txn.date).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    {myEarnings.length === 0 && <tr><td colSpan={4} className="px-8 py-20 text-center opacity-30 font-black uppercase text-[10px] tracking-[0.4em]">Ledger Clear</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeView === 'plans' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto py-12 animate-slideUp">
                    {[
                        { id: PlanType.FREE, title: 'Base Node', desc: 'Standard Operational Access', colorClass: 'indigo', features: ['Standard Referral Rates', 'Weekly Settlement Hub', 'Core Support'] },
                        { id: PlanType.PREPAID, title: 'Elite Alpha', desc: 'Accelerated Profit Scaling', colorClass: 'emerald', features: ['Premium Bonus (+15%)', 'Instant Payout Protocol', 'VIP Agent Access', 'High Priority Pipeline'] }
                    ].map(plan => {
                        const isActive = currentUser?.activePlan === plan.id;
                        return (
                        <div key={plan.id} className={`bg-white dark:bg-gray-800 p-12 rounded-[3.5rem] border-4 transition-all relative overflow-hidden ${isActive ? 'border-indigo-500 shadow-2xl scale-[1.02]' : 'border-gray-100 dark:border-gray-700 hover:border-indigo-100 opacity-80'}`}>
                            {isActive && <div className={`absolute top-6 right-6 ${plan.colorClass === 'indigo' ? 'bg-indigo-600' : 'bg-emerald-600'} text-white text-[8px] font-black uppercase px-4 py-1.5 rounded-full shadow-lg z-10`}>Active Persona</div>}
                            <div className="mb-12"><h3 className="text-3xl font-black uppercase dark:text-white tracking-tighter mb-2">{plan.title}</h3><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{plan.desc}</p></div>
                            <div className="space-y-6 mb-16">{plan.features.map(f => (<div key={f} className="flex items-center gap-4 text-xs font-bold text-gray-700 dark:text-gray-300"><div className={`p-1.5 ${plan.colorClass === 'indigo' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'} rounded-lg shadow-sm`}><Check className="w-4 h-4" /></div><span>{f}</span></div>))}</div>
                            <button onClick={() => !isActive && switchPlan(plan.id)} disabled={isActive} className={`w-full py-6 rounded-2xl font-black uppercase text-xs tracking-[0.3em] transition-all active:scale-95 shadow-xl ${isActive ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed' : plan.colorClass === 'indigo' ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}>{isActive ? 'Current Protocol' : 'Switch Protocol'}</button>
                        </div>
                    )})}
                </div>
            )}

            {activeView === 'profile' && (
                <div className="max-w-6xl mx-auto space-y-10 animate-slideUp">
                    <div className="bg-white dark:bg-gray-800 p-12 rounded-[3.5rem] border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden transition-all hover:shadow-xl flex flex-col md:flex-row items-center md:items-start gap-12">
                        <div className="relative group shrink-0">
                            <div className="relative w-48 h-48 rounded-[3.5rem] overflow-hidden border-8 border-indigo-50 dark:border-indigo-900/20 shadow-2xl">
                                <img src={profileForm.avatar || currentUser?.avatar || `https://ui-avatars.com/api/?name=${currentUser?.name}&background=4f46e5&color=fff`} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="w-8 h-8" /></button>
                            </div>
                            {isVerified && <div className="absolute -bottom-4 -right-4 p-4 bg-emerald-500 text-white rounded-[1.5rem] shadow-2xl animate-bounce ring-4 ring-white dark:ring-gray-800"><BadgeCheck className="w-8 h-8" /></div>}
                        </div>
                        <div className="flex-1 text-center md:text-left space-y-4 pt-4">
                            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-center md:justify-start">
                                <h3 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">{currentUser?.name}</h3>
                                <button 
                                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border ${isEditingProfile ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-indigo-50 border-indigo-100 text-indigo-600 shadow-sm hover:bg-indigo-100'}`}
                                >
                                    {isEditingProfile ? <><X className="w-3.5 h-3.5" /> Cancel Edit</> : <><Edit2 className="w-3.5 h-3.5" /> Edit Profile</>}
                                </button>
                            </div>
                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-[10px] font-black uppercase text-gray-600 dark:text-gray-400 border dark:border-gray-600"><Hash className="w-3.5 h-3.5" /> ID: {currentUser?.id}</div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-[10px] font-black uppercase text-indigo-600 border border-indigo-100"><Award className="w-3.5 h-3.5" /> Rank: {currentUser?.activePlan || 'Standard'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-12 rounded-[3.5rem] border border-gray-100 dark:border-gray-700 shadow-sm space-y-12">
                            <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-700 pb-6">
                                <h4 className="text-[11px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-[0.4em] flex items-center gap-3"><Settings2 className="w-5 h-5 text-indigo-500" /> Administrative Dossier</h4>
                                {isVerified && <span className="flex items-center gap-1.5 text-emerald-600 font-black uppercase text-[10px] tracking-widest bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-800"><CheckCircle className="w-3.5 h-3.5" /> Verified Identity</span>}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                                {[
                                    { label: 'Full Legal Name', key: 'name', icon: UserIcon, locked: false },
                                    { label: 'Mobile Frequency', key: 'mobile', icon: Smartphone, locked: false },
                                    { label: 'WhatsApp Pulse', key: 'whatsapp', icon: MessageCircle, locked: false },
                                    { label: 'Current City', key: 'city', icon: MapPin, locked: false },
                                    { label: 'State Region', key: 'state', icon: Map, locked: false },
                                    { label: 'Pincode Node', key: 'pincode', icon: Navigation, locked: false },
                                ].map((field) => (
                                    <div key={field.key} className="group relative">
                                        <label className="text-[9px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1 mb-2 block">{field.label}</label>
                                        <div className="relative">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500 dark:text-indigo-400"><field.icon className="w-4 h-4" /></div>
                                            <input 
                                                readOnly={!isEditingProfile || field.locked}
                                                className={`w-full pl-12 pr-12 py-4 rounded-2xl transition-all outline-none text-sm font-bold ${isEditingProfile && !field.locked ? 'bg-white dark:bg-gray-800 border-indigo-400 dark:border-indigo-500 shadow-lg ring-4 ring-indigo-500/10 text-gray-900 dark:text-white' : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-700 shadow-inner text-gray-700 dark:text-gray-300'}`} 
                                                value={(profileForm as any)[field.key]} 
                                                onChange={e => setProfileForm({...profileForm, [field.key]: e.target.value})}
                                            />
                                            {isVerified && !isEditingProfile && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 bg-emerald-50 dark:bg-emerald-900/50 p-1 rounded-lg"><Check className="w-3.5 h-3.5" /></div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <div className="md:col-span-2 group">
                                    <label className="text-[9px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1 mb-2 block">Primary Residence Hub</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-4 text-indigo-500 dark:text-indigo-400"><Home className="w-4 h-4" /></div>
                                        <textarea 
                                            readOnly={!isEditingProfile}
                                            className={`w-full pl-12 pr-12 py-4 rounded-2xl transition-all outline-none text-sm font-bold min-h-[100px] resize-none ${isEditingProfile ? 'bg-white dark:bg-gray-800 border-indigo-400 dark:border-indigo-500 shadow-lg ring-4 ring-indigo-500/10 text-gray-900 dark:text-white' : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-700 shadow-inner text-gray-700 dark:text-gray-300'}`} 
                                            value={profileForm.address} 
                                            onChange={e => setProfileForm({...profileForm, address: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                            {isEditingProfile && (
                                <div className="flex justify-end pt-8 border-t border-gray-50 dark:border-gray-700 animate-slideUp">
                                    <button onClick={handleProfileSave} className="px-16 py-6 bg-indigo-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.2em] shadow-2xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-3"><Save className="w-5 h-5" /> Commit Log Changes</button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-10">
                            <div className="bg-white dark:bg-gray-800 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-700 shadow-sm space-y-8">
                                <h4 className="text-[11px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-[0.4em] flex items-center gap-3 border-b border-gray-50 dark:border-gray-700 pb-4"><FileCheck className="w-5 h-5 text-indigo-500" /> KYC Metadata</h4>
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <p className="text-[9px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-1">Digital Protocol Seal</p>
                                        <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 flex items-center justify-center min-h-[120px] shadow-inner relative overflow-hidden group">
                                            {currentUser?.signature ? <img src={currentUser.signature} className="max-h-20 object-contain drop-shadow-xl" alt="Seal" /> : <div className="text-center opacity-30"><PenTool className="w-10 h-10 mx-auto mb-2 text-gray-400 dark:text-gray-500" /><p className="text-[9px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">No Seal Detected</p></div>}
                                            {isVerified && <div className="absolute top-2 right-2 p-1.5 bg-emerald-500 text-white rounded-xl shadow-lg"><BadgeCheck className="w-4 h-4" /></div>}
                                            {isRejected && <div className="absolute top-2 right-2 p-1.5 bg-rose-500 text-white rounded-xl shadow-lg animate-pulse"><XCircle className="w-4 h-4" /></div>}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-4">
                                        {['Front', 'Back'].map(side => (
                                            <div key={side} className="space-y-2">
                                                <p className="text-[8px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-tighter">Aadhaar {side}</p>
                                                <div className="aspect-[4/3] bg-gray-50 dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 relative group cursor-pointer" onClick={() => (currentUser?.documents as any)?.[`aadhaar${side}`] && window.open((currentUser?.documents as any)[`aadhaar${side}`])}>
                                                    {(currentUser?.documents as any)?.[`aadhaar${side}`] ? <img src={(currentUser?.documents as any)[`aadhaar${side}`]} className="w-full h-full object-cover transition-transform group-hover:scale-110" /> : <div className="w-full h-full flex items-center justify-center opacity-20"><CreditCard className="w-8 h-8 text-gray-500" /></div>}
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"><Eye className="w-5 h-5" /></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className={`p-10 rounded-[3.5rem] shadow-2xl space-y-6 relative overflow-hidden group transition-all duration-500 ${isVerified ? 'bg-indigo-600 text-white' : isRejected ? 'bg-rose-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                                <Zap className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform duration-700" />
                                <h4 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                                    {isVerified ? <ShieldCheck className="w-6 h-6" /> : isRejected ? <ShieldAlert className="w-6 h-6" /> : <Lock className="w-6 h-6" />} Access Terminal
                                </h4>
                                <p className="text-sm font-medium opacity-80 leading-relaxed">
                                    {isVerified ? 'Identity verification active. Node authorized for settlement gateway access.' : isRejected ? `Audit deficit detected: ${currentUser?.agreementNotes}. Process repeating authorized.` : 'Verification pulse pending. Complete KYC protocol to unlock terminal functions.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
      </div>

      {/* NEW BANK NODE MODAL */}
      {isAddingBank && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
              <div className="bg-white dark:bg-gray-800 rounded-[3rem] w-full max-w-lg p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown my-auto">
                  <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight">Index New Node</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Configure Settlement Credentials</p>
                      </div>
                      <button onClick={() => setIsAddingBank(false)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all shadow-sm active:scale-90"><X className="w-6 h-6" /></button>
                  </div>
                  
                  <form onSubmit={handleAddBank} className="space-y-6">
                      <div className="space-y-4">
                          <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">Banking Institution</label>
                              <div className="relative">
                                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><Building className="w-4 h-4" /></div>
                                  <input 
                                      required 
                                      placeholder="e.g., HDFC Bank"
                                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner"
                                      value={bankForm.bankName}
                                      onChange={e => setBankForm({...bankForm, bankName: e.target.value})}
                                  />
                              </div>
                          </div>

                          <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">Account Holder Identity</label>
                              <div className="relative">
                                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><UserIcon className="w-4 h-4" /></div>
                                  <input 
                                      required 
                                      placeholder="Legal Name"
                                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm shadow-inner"
                                      value={bankForm.accountHolder}
                                      onChange={e => setBankForm({...bankForm, accountHolder: e.target.value})}
                                  />
                              </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">A/C Number</label>
                                  <div className="relative">
                                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><Hash className="w-4 h-4" /></div>
                                      <input 
                                          required 
                                          type="password"
                                          placeholder="Numbers Only"
                                          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-mono text-sm font-black shadow-inner"
                                          value={bankForm.accountNumber}
                                          onChange={e => setBankForm({...bankForm, accountNumber: e.target.value.replace(/\D/g, '')})}
                                      />
                                  </div>
                              </div>
                              <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">IFSC Pulse</label>
                                  <div className="relative">
                                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><Zap className="w-4 h-4" /></div>
                                      <input 
                                          required 
                                          placeholder="11 Alphanumeric"
                                          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none focus:ring-4 focus:ring-indigo-500/10 font-mono text-sm font-black uppercase shadow-inner"
                                          value={bankForm.ifsc}
                                          onChange={e => setBankForm({...bankForm, ifsc: e.target.value.toUpperCase()})}
                                      />
                                  </div>
                              </div>
                          </div>

                          <div className="flex items-center gap-3 p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                               <button 
                                  type="button"
                                  onClick={() => setBankForm({...bankForm, isPrimary: !bankForm.isPrimary})}
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${bankForm.isPrimary ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-gray-800 text-gray-300 border dark:border-gray-700'}`}
                               >
                                  {bankForm.isPrimary ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                               </button>
                               <div>
                                  <p className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-200">Set as Primary Node</p>
                                  <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Authorize for automated settlements</p>
                               </div>
                          </div>
                      </div>

                      <button 
                          type="submit" 
                          className="w-full py-6 bg-indigo-600 text-white rounded-[1.75rem] font-black uppercase text-xs tracking-[0.2em] shadow-2xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3"
                      >
                          <Landmark className="w-5 h-5" /> Index Node to Dossier
                      </button>
                  </form>
              </div>
          </div>
      )}

      {/* Signature Modal */}
      {isSigningModalOpen && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
              <div className="bg-white dark:bg-gray-800 rounded-[3rem] w-full max-w-4xl p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown my-auto">
                  <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight">Partnership Agreement</h3>
                        {isRejected && <p className="text-rose-500 text-[9px] font-black uppercase tracking-widest mt-1">Audit Failed: {currentUser?.agreementNotes}</p>}
                      </div>
                      <button onClick={() => setIsSigningModalOpen(false)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all shadow-sm"><X className="w-6 h-6" /></button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700 h-[450px] overflow-y-auto scrollbar-thin shadow-inner">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-6 flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-500" /> Agreement Terms</h4>
                          <div className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-relaxed space-y-6">
                              <p>This Partnership Agreement is executed between <b>TRUE VISION SALES</b> and <b>{currentUser?.name}</b> (ID: {currentUser?.id}).</p>
                              {agreement?.content && <div className="pt-4 border-t border-gray-200 dark:border-gray-700 mt-4 whitespace-pre-wrap">{agreement.content.replace(/{{USER_NAME}}/g, currentUser?.name || 'Partner')}</div>}
                          </div>
                      </div>
                      <div className="space-y-8 flex flex-col">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400 tracking-widest ml-2 flex justify-between items-center">
                                <span className="flex items-center gap-2"><PenTool className="w-4 h-4 text-indigo-500" /> Digital Signature Pad</span>
                                <button onClick={clearCanvas} className="text-indigo-600 hover:underline flex items-center gap-1 font-bold"><Eraser className="w-3.5 h-3.5" /> Clear</button>
                            </label>
                            <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-[2rem] bg-white touch-none overflow-hidden h-[300px] relative shadow-inner">
                                <canvas ref={canvasRef} width={400} height={300} className="w-full h-full cursor-crosshair" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={() => setIsDrawing(false)} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={() => setIsDrawing(false)} />
                                <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none"><p className="text-[9px] font-black uppercase text-gray-300 tracking-[0.3em]">Sign within the boundaries</p></div>
                            </div>
                          </div>
                          <div className="mt-auto grid grid-cols-2 gap-4">
                              <button onClick={() => setIsSigningModalOpen(false)} className="py-5 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-sm active:scale-95 transition-all">Cancel</button>
                              <button onClick={handleSignAgreement} className="py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:bg-indigo-700 active:scale-95 transition-all">Execute Agreement</button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
