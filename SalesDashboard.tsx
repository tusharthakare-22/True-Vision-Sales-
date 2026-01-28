import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore, MessageTemplate } from '../store';
import { LeadStatus, Lead, Role, User, Product, Task, PaymentStatus, LeadReminder, Interaction } from '../types';
import { 
  Phone, MessageCircle, Clock, CheckCircle, XCircle, HelpCircle, 
  ChevronDown, ChevronUp, Mail, User as UserIcon, Calendar, Hash, Bell, AlarmClockCheck, X, Send, Trophy, UserCheck, StickyNote, BarChart3,
  Bot, Sparkles, RefreshCw, Copy, BookOpen, Target, ArrowRight, FileText, Eye, Briefcase, Wand2,
  Instagram, Twitter, Linkedin, Ghost, ChevronLeft, ChevronRight, MessageSquare, PenTool, CreditCard, Zap, Plus, Edit3, Trash2, Timer,
  History, Info, Smartphone, Monitor, Code, Save, ImageIcon, File as FileIcon, Search, Filter, Layers, AlertCircle, Link as LinkIcon, ShoppingBag, Star, TrendingUp, Package, Tag, Image as ImageIconLucide, FileDown, ShieldAlert, AlertTriangle, ZapOff, Users, BellRing, Settings2, Activity, FileCheck, ShieldCheck, Download, Mic, Music, CalendarClock, Layout, Terminal, DollarSign, Play, Pause, Square, Trash, FileUp
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, Legend, BarChart, Bar 
} from 'recharts';
import { jsPDF } from "jspdf";

const REJECTION_PROTOCOLS = [
  "Documents mismatch",
  "Signature not properly",
  "Illegible document capture",
  "Expired identification pulse",
  "Discrepancy in legal name",
  "Incorrect document type"
];

// Audio Recorder Component for Lead Pipeline
const AudioRecorder = ({ leadId, existingUrl, onSave }: { leadId: string, existingUrl?: string, onSave: (url: string) => void }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(existingUrl || null);
    const [isPlaying, setIsPlaying] = useState(false);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    const base64data = reader.result as string;
                    setAudioUrl(base64data);
                    onSave(base64data);
                };
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            alert("Microphone access denied or not available.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onloadend = () => {
                const base64data = reader.result as string;
                setAudioUrl(base64data);
                onSave(base64data);
            };
        }
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-inner space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-2">
                    <Mic className={`w-4 h-4 ${isRecording ? 'text-rose-500 animate-pulse' : 'text-indigo-500'}`} /> 
                    {isRecording ? 'Capturing Proof...' : 'Interaction Proof'}
                </p>
                {audioUrl && (
                    <button onClick={() => { setAudioUrl(null); onSave(''); }} className="p-2 text-rose-400 hover:text-rose-600 transition-colors">
                        <Trash className="w-4 h-4" />
                    </button>
                )}
            </div>

            <div className="flex items-center gap-4">
                {!audioUrl ? (
                    <button 
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`flex-1 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${isRecording ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-indigo-600 text-white shadow-indigo-200'}`}
                    >
                        {isRecording ? <><Square className="w-4 h-4 fill-current" /> Stop & Save</> : <><Mic className="w-4 h-4" /> Start Recording</>}
                    </button>
                ) : (
                    <div className="flex-1 flex items-center gap-3">
                        <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />
                        <button 
                            onClick={togglePlay}
                            className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-xl active:scale-95"
                        >
                            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                        </button>
                        <div className="flex-1 h-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center px-4 overflow-hidden">
                            <div className="flex gap-1 items-center w-full justify-center">
                                {[...Array(24)].map((_, i) => (
                                    <div 
                                        key={i} 
                                        className={`w-1 rounded-full bg-indigo-500 transition-all duration-300 ${isPlaying ? 'animate-pulse' : 'h-2 opacity-30'}`}
                                        style={{ height: isPlaying ? `${Math.random() * 20 + 4}px` : '8px' }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                
                {!isRecording && !audioUrl && (
                   <label className="p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-gray-400 hover:text-indigo-600 cursor-pointer shadow-sm">
                      <FileUp className="w-5 h-5" />
                      <input type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
                   </label>
                )}
            </div>
        </div>
    );
};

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

  return (
    <div className="relative w-full h-full group overflow-hidden bg-white dark:bg-gray-800">
      <img key={currentIndex} src={images[currentIndex]} className="w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-110" alt="Product" />
    </div>
  );
};

const EmptyState = ({ icon: Icon, message }: { icon: any, message: string }) => (
    <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 py-16 text-center space-y-4 w-full">
        <div className="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Icon className="w-8 h-8 text-gray-300" />
        </div>
        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-[0.3em]">{message}</p>
    </div>
);

export const SalesDashboard = () => {
  const { 
    leads, users, currentUser, products, tasks, updateLeadStatus, updateUserAgreementStatus, updateLeadRecording, updateLeadNote,
    pushNotification, templates, addTemplate, deleteTemplate, updateTemplate, addInteraction, setFollowUp, agreement
  } = useStore();
  
  const [activeTab, setActiveTab] = useState<'leads' | 'followups' | 'agreements' | 'templates' | 'catalog' | 'reports'>('leads');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [reviewAgreementUser, setReviewAgreementUser] = useState<User | null>(null);
  const [agreementNote, setAgreementNote] = useState('');
  const [localNote, setLocalNote] = useState('');
  
  // Action modals
  const [actionSelection, setActionSelection] = useState<{lead: Lead, type: 'whatsapp' | 'email'} | null>(null);
  const [activeCallbackAlert, setActiveCallbackAlert] = useState<Lead | null>(null);

  // Blueprint management state
  const [templateModalMode, setTemplateModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState<Omit<MessageTemplate, 'id'>>({
    name: '',
    content: '',
    type: 'whatsapp'
  });

  const myLeads = useMemo(() => leads.filter(l => l.assignedTo === currentUser?.id), [leads, currentUser?.id]);
  
  const followUpLeads = useMemo(() => 
    myLeads.filter(l => l.followUp).sort((a, b) => new Date(a.followUp!).getTime() - new Date(b.followUp!).getTime()), 
    [myLeads]
  );

  // Real-time Callback Monitor
  useEffect(() => {
    const monitor = setInterval(() => {
        const now = new Date().getTime();
        const dueLead = followUpLeads.find(l => {
            const followTime = new Date(l.followUp!).getTime();
            // Show alert if time has passed and hasn't been cleared
            return followTime <= now;
        });

        if (dueLead && !activeCallbackAlert) {
            setActiveCallbackAlert(dueLead);
            pushNotification(currentUser?.id || '', 'Callback Pulse Detected', `Priority interaction required for ${dueLead.name}.`, 'lead');
        }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(monitor);
  }, [followUpLeads, activeCallbackAlert, currentUser?.id, pushNotification]);

  const handleAddBlueprint = (e: React.FormEvent) => {
    e.preventDefault();
    if (templateModalMode === 'add') {
      addTemplate(templateForm);
      alert('New messaging sequence deployed.');
    } else if (templateModalMode === 'edit' && editingTemplateId) {
      updateTemplate(editingTemplateId, templateForm);
      alert('Messaging sequence calibrated.');
    }
    setTemplateModalMode(null);
    setEditingTemplateId(null);
    setTemplateForm({ name: '', content: '', type: 'whatsapp' });
  };

  const reportData = useMemo(() => {
    const sourceStats = leads.reduce((acc: any, lead) => {
      const source = lead.referrerId ? 'Referral Node' : 'Direct Entry';
      if (!acc[source]) acc[source] = { name: source, total: 0, successful: 0 };
      acc[source].total += 1;
      if (lead.status === LeadStatus.SUCCESSFUL) acc[source].successful += 1;
      return acc;
    }, {});

    const conversionBySource = Object.values(sourceStats).map((s: any) => ({
      ...s,
      rate: Math.round((s.successful / s.total) * 100) || 0
    }));

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      return {
        date: d.toLocaleDateString([], { day: '2-digit', month: 'short' }),
        conversions: leads.filter(l => l.status === LeadStatus.SUCCESSFUL && l.convertedAt?.startsWith(dateStr)).length
      };
    }).reverse();

    const revenueByCatChart = [
        { name: 'Direct Sales', value: leads.filter(l => l.status === LeadStatus.SUCCESSFUL).length * 500 },
        { name: 'Referrals', value: leads.filter(l => l.status === LeadStatus.SUCCESSFUL && l.referrerId).length * 150 }
    ];

    const leaderboard = users.filter(u => u.role === Role.SALES).map(u => ({
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        successful: leads.filter(l => l.assignedTo === u.id && l.status === LeadStatus.SUCCESSFUL).length
    })).sort((a, b) => b.successful - a.successful);

    return { conversionBySource, last7Days, revenueByCatChart, leaderboard };
  }, [leads, users]);

  const kycUsers = users.filter(u => u.role === Role.USER && (u.agreementStatus === 'PENDING' || u.agreementStatus === 'SIGNED' || u.agreementStatus === 'REJECTED'));

  const handleActionExecution = (lead: Lead, type: 'call' | 'msg' | 'email', contact: string, customBody?: string) => {
      addInteraction(lead.id, type === 'msg' ? 'msg' : (type === 'email' ? 'email' : 'call'));
      const body = customBody ? encodeURIComponent(customBody) : '';
      if (type === 'call') window.location.href = `tel:${contact}`;
      if (type === 'msg') window.open(`https://wa.me/${contact}?text=${body}`, '_blank');
      if (type === 'email') {
          const subject = encodeURIComponent('True Vision Sales - Follow up');
          window.location.href = `mailto:${contact}?subject=${subject}&body=${body}`;
      }
      setActionSelection(null);
      setActiveCallbackAlert(null); // Clear alert if handled
  };

  const handleInjectBlueprint = (lead: Lead, tplId: string) => {
    const blueprint = templates.find(t => t.id === tplId);
    if (!blueprint) return;

    const content = blueprint.content
        .replace(/{{name}}/g, lead.name)
        .replace(/{{sender}}/g, currentUser?.name || 'Agent');

    const isEmail = (actionSelection?.type === 'email' || blueprint.type === 'email');
    const contact = isEmail ? lead.email : (lead.whatsapp || lead.mobile);
    handleActionExecution(lead, isEmail ? 'email' : 'msg', contact, content);
    pushNotification(currentUser?.id || '', 'Sequence Injected', `Protocol "${blueprint.name}" sent to ${lead.name}.`, 'system');
  };

  const handleSetFollowUp = (leadId: string, date: string | null) => {
      setFollowUp(leadId, date);
      const lead = myLeads.find(l => l.id === leadId);
      if (date && lead) {
          pushNotification(currentUser?.id || '', 'Callback Scheduled', `Lead "${lead.name}" indexed for callback on ${new Date(date).toLocaleString()}.`, 'system');
      }
  };

  const handlePostponeCallback = (lead: Lead, minutes: number) => {
      const newDate = new Date(new Date().getTime() + minutes * 60000).toISOString();
      handleSetFollowUp(lead.id, newDate);
      setActiveCallbackAlert(null);
      pushNotification(currentUser?.id || '', 'Protocol Delayed', `Callback for ${lead.name} postponed by ${minutes}m.`, 'system');
  };

  const handleDownloadUserAgreement = (user: User) => {
      if (!agreement) return;
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229); 
      doc.text("TRUE VISION SALES", 105, 25, { align: 'center' });
      doc.setFontSize(14);
      doc.setTextColor(31, 41, 55); 
      doc.text("CERTIFIED PARTNERSHIP AGREEMENT", 105, 35, { align: 'center' });
      
      const sigY = 240;
      doc.setFont('helvetica', 'bold');
      doc.text("AUTHORIZED DIGITAL SIGNATURE:", 120, sigY);
      doc.setFont('helvetica', 'normal');
      doc.text(user.name, 120, sigY + 8);
      if (user.signature) doc.addImage(user.signature, 'PNG', 120, sigY + 12, 50, 20);

      doc.save(`Agreement_${user.id}.pdf`);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Sales Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
              { label: 'Pipeline', val: `${myLeads.length} leads`, icon: Briefcase, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
              { label: 'Closed', val: `${myLeads.filter(l => l.status === LeadStatus.SUCCESSFUL).length} wins`, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Interaction Queue', val: `${followUpLeads.length} pending`, icon: CalendarClock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' }
          ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}><stat.icon className="w-6 h-6" /></div>
                  <div><p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{stat.label}</p><h3 className="text-xl font-black text-gray-900 dark:text-white">{stat.val}</h3></div>
              </div>
          ))}
          <div className="bg-indigo-600 p-6 rounded-[2rem] text-white shadow-xl flex items-center gap-4 relative overflow-hidden group">
              <Trophy className="absolute -right-2 -bottom-2 w-16 h-16 opacity-10 group-hover:scale-125 transition-transform" />
              <div className="p-3 bg-white/20 rounded-xl"><Sparkles className="w-6 h-6" /></div>
              <div className="relative z-10"><p className="text-[10px] font-black uppercase opacity-60 tracking-widest">Pulse Rate</p><h3 className="text-xl font-black">{myLeads.length > 0 ? Math.round((myLeads.filter(l => l.status === LeadStatus.SUCCESSFUL).length / myLeads.length) * 100) : 0}%</h3></div>
          </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl w-fit overflow-x-auto no-scrollbar max-w-full shadow-inner">
          {[
              { id: 'leads', label: 'Pipeline', icon: Layers },
              { id: 'followups', label: 'Callbacks', icon: CalendarClock },
              { id: 'agreements', label: 'KYC Audit', icon: FileCheck },
              { id: 'templates', label: 'Protocol Blueprints', icon: BookOpen },
              { id: 'catalog', label: 'Inventory', icon: ShoppingBag },
              { id: 'reports', label: 'Performance', icon: BarChart3 }
          ].map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
              >
                  <tab.icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
          ))}
      </div>

      <div className="min-h-[600px]">
          {activeTab === 'leads' && (
              <div className="space-y-4 animate-slideUp">
                  {myLeads.map(lead => (
                      <div key={lead.id} className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden transition-all hover:border-indigo-100 group">
                          <div className={`p-6 flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer ${expandedId === lead.id ? 'bg-indigo-50/10' : ''}`} onClick={() => { setExpandedId(expandedId === lead.id ? null : lead.id); setLocalNote(lead.notes || ''); }}>
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner group-hover:scale-110 transition-transform">
                                        <UserIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-lg text-gray-900 dark:text-white uppercase tracking-tighter leading-none mb-1">{lead.name}</h4>
                                        <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">UID: {lead.id}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8">
                                    <div className="flex items-center gap-2">
                                        <button onClick={(e) => { e.stopPropagation(); handleActionExecution(lead, 'call', lead.mobile); }} className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"><Phone className="w-4 h-4" /></button>
                                        <button onClick={(e) => { e.stopPropagation(); setActionSelection({lead, type: 'whatsapp'}); }} className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"><MessageCircle className="w-4 h-4" /></button>
                                        <button onClick={(e) => { e.stopPropagation(); setActionSelection({lead, type: 'email'}); }} className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all"><Mail className="w-4 h-4" /></button>
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${lead.status === LeadStatus.SUCCESSFUL ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : lead.status === LeadStatus.NOT_INTERESTED ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                                        {lead.status}
                                    </span>
                                    {expandedId === lead.id ? <ChevronUp className="text-indigo-600" /> : <ChevronDown className="text-gray-300" />}
                                </div>
                          </div>
                          
                          {expandedId === lead.id && (
                              <div className="p-10 border-t border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-900/10 animate-slideDown">
                                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                      <div className="space-y-8">
                                          <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center gap-2"><Mic className="w-4 h-4" /> Interaction Proof</h5>
                                          <AudioRecorder leadId={lead.id} existingUrl={lead.recordingUrl} onSave={(url) => updateLeadRecording(lead.id, url)} />
                                          
                                          <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl border border-indigo-100 dark:border-indigo-900 shadow-xl space-y-4">
                                              <div className="flex items-center gap-2 mb-2">
                                                  <CalendarClock className="w-4 h-4 text-indigo-600" />
                                                  <h6 className="text-[10px] font-black uppercase text-gray-900 dark:text-white tracking-widest">Schedule Callback</h6>
                                              </div>
                                              <div className="space-y-3">
                                                  <input 
                                                    type="datetime-local" 
                                                    className="w-full p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 text-[11px] font-bold outline-none dark:text-white"
                                                    value={lead.followUp || ''}
                                                    onChange={e => handleSetFollowUp(lead.id, e.target.value)}
                                                  />
                                                  {lead.followUp && (
                                                      <button 
                                                        onClick={() => handleSetFollowUp(lead.id, null)}
                                                        className="w-full py-2.5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-xl text-[8px] font-black uppercase tracking-widest border border-rose-100 dark:border-rose-800 transition-all"
                                                      >
                                                          Clear Schedule
                                                      </button>
                                                  )}
                                              </div>
                                          </div>
                                      </div>
                                      <div className="space-y-8">
                                          <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Pipeline State</h5>
                                          <div className="grid grid-cols-1 gap-2">
                                              {Object.values(LeadStatus).map(s => (
                                                  <button 
                                                    key={s} 
                                                    onClick={() => { updateLeadStatus(lead.id, s); if(s === LeadStatus.SUCCESSFUL) pushNotification(lead.referrerId, 'Success!', `Your lead ${lead.name} has converted!`, 'payment'); }}
                                                    className={`py-3.5 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-between ${lead.status === s ? 'bg-indigo-600 text-white shadow-xl scale-[1.02]' : 'bg-white dark:bg-gray-800 text-gray-400 border border-gray-100 dark:border-gray-700 hover:border-indigo-200'}`}
                                                  >
                                                      {s}
                                                      {lead.status === s && <CheckCircle className="w-4 h-4" />}
                                                  </button>
                                              ))}
                                          </div>
                                      </div>

                                      {/* ACTION HISTORY LOGS */}
                                      <div className="space-y-8">
                                          <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center gap-2"><History className="w-4 h-4" /> Action Protocol History</h5>
                                          <div className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-inner max-h-[350px] overflow-y-auto no-scrollbar space-y-4">
                                              {lead.interactions && lead.interactions.length > 0 ? (
                                                  lead.interactions.map((interaction) => (
                                                      <div key={interaction.id} className="flex gap-4 group">
                                                          <div className={`p-2.5 h-fit rounded-xl transition-all ${interaction.type === 'call' ? 'bg-indigo-50 text-indigo-600' : interaction.type === 'msg' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                                                              {interaction.type === 'call' ? <Phone className="w-3.5 h-3.5" /> : interaction.type === 'msg' ? <MessageCircle className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                                                          </div>
                                                          <div className="flex-1 border-b border-gray-50 dark:border-gray-700 pb-3 group-last:border-none">
                                                              <p className="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none mb-1">
                                                                  Protocol: {interaction.type === 'call' ? 'Cellular Connect' : interaction.type === 'msg' ? 'WhatsApp Sequence' : 'Email Dispatch'}
                                                              </p>
                                                              <div className="flex items-center gap-2 text-gray-400 font-mono text-[9px] font-bold">
                                                                  <Clock className="w-3 h-3" /> {new Date(interaction.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                                              </div>
                                                          </div>
                                                      </div>
                                                  ))
                                              ) : (
                                                  <div className="py-12 text-center opacity-30 flex flex-col items-center gap-2 grayscale">
                                                      <History className="w-10 h-10 text-gray-300" />
                                                      <p className="text-[8px] font-black uppercase tracking-widest">No Protocol Cycles</p>
                                                  </div>
                                              )}
                                          </div>
                                      </div>

                                      <div className="space-y-8">
                                          <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] flex items-center gap-2"><StickyNote className="w-4 h-4" /> Log Summary</h5>
                                          <textarea 
                                            className="w-full p-6 rounded-[2.5rem] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-inner outline-none text-xs leading-relaxed dark:text-white min-h-[200px]"
                                            placeholder="Document lead interactions..."
                                            value={localNote}
                                            onChange={(e) => setLocalNote(e.target.value)}
                                            onBlur={() => updateLeadNote(lead.id, localNote)}
                                          />
                                          <button onClick={() => { updateLeadNote(lead.id, localNote); alert('Logs synced.'); }} className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-all">Synchronize Logs</button>
                                      </div>
                                  </div>
                              </div>
                          )}
                      </div>
                  ))}
                  {myLeads.length === 0 && <EmptyState icon={Layers} message="No records in pipeline" />}
              </div>
          )}

          {activeTab === 'followups' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-slideUp">
                  <div className="space-y-6">
                      <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] flex items-center gap-3 ml-2"><CalendarClock className="w-5 h-5 text-indigo-500" /> Interaction Queue</h3>
                      {followUpLeads.map(lead => (
                          <div key={lead.id} className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between group hover:shadow-lg transition-all relative overflow-hidden">
                              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600" />
                              <div className="flex items-center gap-4">
                                  <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl group-hover:rotate-12 transition-transform"><Clock className="w-5 h-5" /></div>
                                  <div>
                                      <h4 className="font-black text-sm text-gray-900 dark:text-white uppercase">{lead.name}</h4>
                                      <p className="text-[9px] font-mono text-indigo-500 font-bold uppercase flex items-center gap-1.5 mt-1">
                                          <Calendar className="w-3 h-3" /> Scheduled: {new Date(lead.followUp!).toLocaleString()}
                                      </p>
                                  </div>
                              </div>
                              <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => setActiveCallbackAlert(lead)}
                                    className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg active:scale-90 transition-all flex items-center gap-2 px-4"
                                  >
                                      <Zap className="w-4 h-4" />
                                      <span className="text-[9px] font-black uppercase tracking-widest hidden sm:inline">Launch Alert</span>
                                  </button>
                                  <button 
                                    onClick={() => { setExpandedId(lead.id); setActiveTab('leads'); }}
                                    className="p-3 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-xl hover:bg-gray-100 transition-all"
                                  >
                                      <ArrowRight className="w-4 h-4" />
                                  </button>
                              </div>
                          </div>
                      ))}
                      {followUpLeads.length === 0 && <EmptyState icon={CalendarClock} message="All callbacks cleared" />}
                  </div>

                  <div className="space-y-6">
                      <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] flex items-center gap-3 ml-2"><Bot className="w-5 h-5 text-indigo-500" /> Queue Intelligence</h3>
                      <div className="bg-white dark:bg-gray-800 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm space-y-6">
                          <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-[2rem] border border-indigo-100 dark:border-indigo-800">
                                <p className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-widest mb-2">Protocol: Timed Interactions</p>
                                <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium leading-relaxed">
                                    Scheduling follow-ups increases conversion efficiency by 40%. The interaction queue tracks your commitments and sends real-time dashboard notifications.
                                </p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Today</p>
                                    <p className="text-xl font-black text-gray-900 dark:text-white">
                                        {followUpLeads.filter(l => new Date(l.followUp!).toDateString() === new Date().toDateString()).length}
                                    </p>
                                </div>
                                <div className="p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Upcoming</p>
                                    <p className="text-xl font-black text-gray-900 dark:text-white">
                                        {followUpLeads.filter(l => new Date(l.followUp!) > new Date()).length}
                                    </p>
                                </div>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {activeTab === 'agreements' && (
              <div className="space-y-6 animate-slideUp">
                  <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] flex items-center gap-3 ml-2"><FileCheck className="w-5 h-5 text-indigo-500" /> Identity Hub</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {kycUsers.map(user => (
                          <div key={user.id} className="bg-white dark:bg-gray-800 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all group">
                              <div className="flex items-center gap-4 mb-8">
                                  <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}`} className="w-14 h-14 rounded-2xl ring-4 ring-gray-50 dark:ring-gray-900 shadow-md" />
                                  <div>
                                      <h4 className="font-black text-lg text-gray-900 dark:text-white uppercase tracking-tighter mb-1">{user.name}</h4>
                                      <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">{user.id}</p>
                                  </div>
                              </div>
                              <div className="space-y-4 mb-10 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                  <div className="flex justify-between border-b dark:border-gray-700 pb-2"><span>Status</span><span className="text-indigo-600">{user.agreementStatus}</span></div>
                                  <div className="flex justify-between border-b dark:border-gray-700 pb-2"><span>Proof</span><span className="text-gray-900 dark:text-white">Aadhaar Docs</span></div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                  <button onClick={() => { setReviewAgreementUser(user); setAgreementNote(''); }} className="py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"><Eye className="w-4 h-4" /> Audit</button>
                                  <button onClick={() => handleDownloadUserAgreement(user)} className="py-4 bg-gray-50 dark:bg-gray-900 text-gray-400 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-gray-100 dark:border-gray-700 hover:bg-white transition-all"><FileDown className="w-4 h-4" /></button>
                              </div>
                          </div>
                      ))}
                      {kycUsers.length === 0 && <EmptyState icon={FileCheck} message="No pending audits" />}
                  </div>
              </div>
          )}

          {activeTab === 'templates' && (
              <div className="space-y-8 animate-slideUp">
                  <div className="flex justify-between items-center px-2">
                      <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] flex items-center gap-3"><BookOpen className="w-5 h-5 text-indigo-500" /> Messaging Blueprints</h3>
                      <button onClick={() => setTemplateModalMode('add')} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 active:scale-95 transition-all"><Plus className="w-4 h-4" /> New Sequence</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {templates.map(tpl => (
                          <div key={tpl.id} className="bg-white dark:bg-gray-800 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all flex flex-col group relative">
                              <div className="flex items-center justify-between mb-6">
                                  <div className={`p-3 rounded-2xl ${tpl.type === 'whatsapp' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                                      {tpl.type === 'whatsapp' ? <MessageCircle className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
                                  </div>
                                  <div className="flex gap-2">
                                      <button onClick={() => { setEditingTemplateId(tpl.id); setTemplateForm({...tpl}); setTemplateModalMode('edit'); }} className="p-2 text-gray-400 hover:text-indigo-600"><Edit3 className="w-4 h-4" /></button>
                                      <button onClick={() => deleteTemplate(tpl.id)} className="p-2 text-gray-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                                  </div>
                              </div>
                              <h4 className="font-black text-lg text-gray-900 dark:text-white uppercase tracking-tight mb-4">{tpl.name}</h4>
                              <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-inner flex-1 mb-8">
                                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium line-clamp-4">"{tpl.content}"</p>
                              </div>
                              <button onClick={() => { navigator.clipboard.writeText(tpl.content); alert('Copied.'); }} className="w-full py-4 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-indigo-100 dark:border-indigo-800 hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 active:scale-95"><Copy className="w-4 h-4" /> Copy Sequence</button>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {activeTab === 'reports' && (
              <div className="space-y-10 animate-slideUp">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="bg-white dark:bg-gray-800 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-700 shadow-sm">
                          <h4 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] mb-10 flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-500" /> Conv. Velocity</h4>
                          <div className="h-80">
                              <ResponsiveContainer width="100%" height="100%">
                                  <AreaChart data={reportData.last7Days}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                      <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)' }} />
                                      <Area type="monotone" dataKey="conversions" stroke="#6366f1" strokeWidth={4} fill="#6366f1" fillOpacity={0.1} />
                                  </AreaChart>
                              </ResponsiveContainer>
                          </div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 p-10 rounded-[3.5rem] border border-gray-100 dark:border-gray-700 shadow-sm">
                          <h4 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] mb-10 flex items-center gap-2"><DollarSign className="w-5 h-5 text-emerald-500" /> Revenue Node</h4>
                          <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={reportData.revenueByCatChart} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={10} dataKey="value">
                                        <Cell fill="#6366f1" />
                                        <Cell fill="#10b981" />
                                    </Pie>
                                    <Tooltip />
                                    <Legend iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {activeTab === 'catalog' && (
              <div className="space-y-8 animate-slideUp">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                      <h3 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.4em] flex items-center gap-3"><ShoppingBag className="w-5 h-5 text-indigo-500" /> Inventory Pulse</h3>
                      <div className="relative max-w-md w-full">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input 
                            placeholder="Search catalog..." 
                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 text-xs font-bold uppercase shadow-sm"
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                          />
                      </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                      {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                          <div key={p.id} className="bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-500 flex flex-col hover:-translate-y-2">
                                <div className="aspect-[4/5] relative border-b border-gray-50 dark:border-gray-800">
                                    <ProductSlideshow images={p.images || [p.image]} />
                                    <div className="absolute top-5 left-5 px-3 py-1 bg-indigo-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest shadow-xl">{p.category}</div>
                                </div>
                                <div className="p-8 flex flex-col flex-1">
                                    <h4 className="font-black text-xl text-gray-900 dark:text-white uppercase tracking-tighter mb-2 group-hover:text-indigo-600 transition-colors">{p.name}</h4>
                                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50 dark:border-gray-800">
                                        <div className="flex flex-col">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">MSRP</p>
                                            <p className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">₹{p.price.toLocaleString()}</p>
                                        </div>
                                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl group-hover:rotate-12 transition-transform"><Tag className="w-5 h-5" /></div>
                                    </div>
                                </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}
      </div>

      {/* PRIORITY CALLBACK NOTIFICATION MODAL */}
      {activeCallbackAlert && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-indigo-900/40 backdrop-blur-xl">
              <div className="bg-white dark:bg-gray-800 rounded-[3.5rem] w-full max-w-lg p-10 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/20 dark:border-gray-700 animate-slideDown overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600 animate-pulse" />
                  <div className="flex justify-between items-start mb-8">
                      <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-[2rem] flex items-center justify-center text-indigo-600 ring-8 ring-indigo-500/10">
                              <BellRing className="w-8 h-8 animate-bounce" />
                          </div>
                          <div>
                              <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">Interaction Due</h3>
                              <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest mt-2">Pipeline Priority Node</p>
                          </div>
                      </div>
                      <button onClick={() => setActiveCallbackAlert(null)} className="p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-rose-500 transition-all rounded-full"><X className="w-6 h-6" /></button>
                  </div>

                  <div className="p-8 bg-gray-50 dark:bg-gray-900/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 mb-8 space-y-6">
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-md">
                              <UserIcon className="w-6 h-6 text-gray-400" />
                          </div>
                          <div>
                              <h4 className="font-black text-lg text-gray-900 dark:text-white uppercase">{activeCallbackAlert.name}</h4>
                              <p className="text-[10px] text-gray-400 font-mono">{activeCallbackAlert.email}</p>
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700">
                              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Mobile</p>
                              <p className="text-xs font-bold text-gray-700 dark:text-gray-200">{activeCallbackAlert.mobile}</p>
                          </div>
                          <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700">
                              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Scheduled</p>
                              <p className="text-xs font-bold text-indigo-600">{new Date(activeCallbackAlert.followUp!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                      <button 
                        onClick={() => handleActionExecution(activeCallbackAlert, 'call', activeCallbackAlert.mobile)}
                        className="flex flex-col items-center gap-3 p-6 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl group hover:bg-indigo-600 transition-all border border-indigo-100 dark:border-indigo-900"
                      >
                          <Phone className="w-6 h-6 text-indigo-600 group-hover:text-white transition-colors" />
                          <span className="text-[8px] font-black uppercase text-indigo-600 group-hover:text-white">Call</span>
                      </button>
                      <button 
                        onClick={() => { setActionSelection({lead: activeCallbackAlert, type: 'whatsapp'}); setActiveCallbackAlert(null); }}
                        className="flex flex-col items-center gap-3 p-6 bg-emerald-50 dark:bg-emerald-900/30 rounded-3xl group hover:bg-emerald-600 transition-all border border-emerald-100 dark:border-emerald-900"
                      >
                          <MessageCircle className="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" />
                          <span className="text-[8px] font-black uppercase text-emerald-600 group-hover:text-white">WhatsApp</span>
                      </button>
                      <button 
                        onClick={() => { setActionSelection({lead: activeCallbackAlert, type: 'email'}); setActiveCallbackAlert(null); }}
                        className="flex flex-col items-center gap-3 p-6 bg-blue-50 dark:bg-blue-900/30 rounded-3xl group hover:bg-blue-600 transition-all border border-blue-100 dark:border-blue-900"
                      >
                          <Mail className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
                          <span className="text-[8px] font-black uppercase text-blue-600 group-hover:text-white">Email</span>
                      </button>
                  </div>

                  <div className="flex gap-4">
                      <button 
                        onClick={() => handlePostponeCallback(activeCallbackAlert, 15)}
                        className="flex-1 py-4 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-all"
                      >
                          Postpone 15m
                      </button>
                      <button 
                        onClick={() => { handleSetFollowUp(activeCallbackAlert.id, null); setActiveCallbackAlert(null); }}
                        className="px-8 py-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-rose-100 active:scale-95 transition-all"
                      >
                          Skip
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Blueprint Choice Modal */}
      {actionSelection && (
          <div className="fixed inset-0 z-[600] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md overflow-hidden">
              <div className="bg-white dark:bg-gray-800 rounded-[3rem] w-full max-w-xl p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown overflow-y-auto max-h-[85vh]">
                  <div className="flex justify-between items-start mb-8">
                      <div>
                          <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight leading-none">Choose Blueprint</h3>
                          <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest mt-2">Modal: {actionSelection.type === 'whatsapp' ? 'WhatsApp Sequence' : 'Email Protocol'} for {actionSelection.lead.name}</p>
                      </div>
                      <button onClick={() => setActionSelection(null)} className="p-2.5 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all"><X className="w-6 h-6" /></button>
                  </div>

                  <div className="space-y-4">
                      {templates.filter(t => t.type === actionSelection.type).length > 0 ? (
                          templates.filter(t => t.type === actionSelection.type).map((tpl) => (
                              <button 
                                key={tpl.id}
                                onClick={() => handleInjectBlueprint(actionSelection.lead, tpl.id)}
                                className="w-full text-left p-6 bg-gray-50 dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-700 hover:border-indigo-400 hover:bg-white dark:hover:bg-gray-800 transition-all group"
                              >
                                  <div className="flex justify-between items-start mb-4">
                                      <h4 className="font-black text-sm text-gray-900 dark:text-white uppercase tracking-tight group-hover:text-indigo-600">{tpl.name}</h4>
                                      <div className="p-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm text-indigo-600"><Zap className="w-3.5 h-3.5" /></div>
                                  </div>
                                  <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium line-clamp-2 leading-relaxed italic">"{tpl.content.replace(/{{name}}/g, actionSelection.lead.name)}"</p>
                              </button>
                          ))
                      ) : (
                        <div className="py-12 flex flex-col items-center justify-center text-center opacity-40 grayscale">
                            <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">No {actionSelection.type} Blueprints Indexed</p>
                            <button onClick={() => { setActionSelection(null); setActiveTab('templates'); }} className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Create One Now</button>
                        </div>
                      )}
                      
                      <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                          <button 
                            onClick={() => handleActionExecution(actionSelection.lead, actionSelection.type, actionSelection.type === 'email' ? actionSelection.lead.email : (actionSelection.lead.whatsapp || actionSelection.lead.mobile))}
                            className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-all"
                          >
                              <Send className="w-3.5 h-3.5" /> Proceed without Blueprint
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* KYC Review Modal */}
      {reviewAgreementUser && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
            <div className="bg-white dark:bg-gray-800 rounded-[3rem] w-full max-w-4xl p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown my-auto">
                <div className="flex justify-between items-start mb-10">
                    <div>
                        <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight leading-none mb-1">KYC Audit Terminal</h3>
                        <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest">Evaluating Node: {reviewAgreementUser.name}</p>
                    </div>
                    <button onClick={() => setReviewAgreementUser(null)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all shadow-sm active:scale-90"><X className="w-6 h-6" /></button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        {['aadhaarFront', 'aadhaarBack'].map((side) => (
                            <div key={side} className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2 flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-indigo-500" /> Aadhaar Proof ({side.includes('Front') ? 'Front' : 'Back'})
                                </label>
                                <div className="aspect-[1.6/1] bg-gray-50 dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-inner group cursor-pointer" onClick={() => window.open((reviewAgreementUser.documents as any)?.[side])}>
                                    <img src={(reviewAgreementUser.documents as any)?.[side]} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                </div>
                            </div>
                        ))}

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2 flex items-center gap-2">
                                <PenTool className="w-4 h-4 text-indigo-500" /> Digital Signature Seal
                            </label>
                            <div className="aspect-[1.6/1] bg-gray-50 dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-inner flex items-center justify-center p-6 group">
                                {reviewAgreementUser.signature ? (
                                    <img src={reviewAgreementUser.signature} className="max-h-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform" alt="Signature" />
                                ) : (
                                    <div className="text-center opacity-30">
                                        <PenTool className="w-8 h-8 mx-auto mb-2" />
                                        <p className="text-[8px] font-black uppercase tracking-widest">No Signature Recorded</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="space-y-8 flex flex-col">
                        <div className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-inner flex-1 space-y-6">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-4">Audit Payload</label>
                            <div className="flex flex-wrap gap-2">
                                {REJECTION_PROTOCOLS.map(p => (
                                    <button key={p} onClick={() => setAgreementNote(p)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border transition-all ${agreementNote === p ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 text-gray-400 border-gray-100 dark:border-gray-700 hover:border-indigo-200'}`}>{p}</button>
                                ))}
                            </div>
                            <textarea 
                                className="w-full p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 outline-none text-xs font-medium dark:text-white min-h-[120px] shadow-sm"
                                placeholder="Audit logs..."
                                value={agreementNote}
                                onChange={(e) => setAgreementNote(e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => { updateUserAgreementStatus(reviewAgreementUser.id, 'APPROVED', agreementNote); setReviewAgreementUser(null); }} className="py-5 bg-emerald-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:bg-emerald-600 active:scale-95 transition-all">Authorize Node</button>
                            <button onClick={() => { updateUserAgreementStatus(reviewAgreementUser.id, 'REJECTED', agreementNote); setReviewAgreementUser(null); }} className="py-5 bg-rose-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:bg-rose-600 active:scale-95 transition-all">Reject protocol</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Template Blueprint Modal */}
      {templateModalMode && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md">
              <div className="bg-white dark:bg-gray-800 rounded-[3rem] w-full max-w-lg p-10 shadow-2xl border border-gray-100 dark:border-gray-700 animate-slideDown">
                  <div className="flex justify-between items-center mb-8">
                      <div>
                          <h3 className="font-black text-2xl text-gray-900 dark:text-white uppercase tracking-tight">{templateModalMode === 'add' ? 'Construct Protocol' : 'Calibrate Protocol'}</h3>
                      </div>
                      <button onClick={() => setTemplateModalMode(null)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full text-gray-400 hover:text-rose-500 transition-all shadow-sm"><X className="w-6 h-6" /></button>
                  </div>
                  <form onSubmit={handleAddBlueprint} className="space-y-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Sequence Identifier</label>
                          <input required className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none text-sm font-bold shadow-inner" value={templateForm.name} onChange={(e) => setTemplateForm({...templateForm, name: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Modal Velocity</label>
                          <select className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none text-sm font-bold shadow-inner cursor-pointer" value={templateForm.type} onChange={(e) => setTemplateForm({...templateForm, type: e.target.value as any})}>
                              <option value="whatsapp">WhatsApp Seq</option>
                              <option value="email">Email Seq</option>
                          </select>
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Payload Content</label>
                          <textarea required className="w-full p-5 rounded-[2rem] bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 dark:text-white outline-none text-sm min-h-[200px] shadow-inner leading-relaxed" value={templateForm.content} onChange={(e) => setTemplateForm({...templateForm, content: e.target.value})} />
                      </div>
                      <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3"><Save className="w-5 h-5" /> Deploy Blueprint</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};