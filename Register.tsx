
import React, { useState } from 'react';
import { useStore } from '../store';
import { UserPlus, ArrowLeft, Lock, Check, X, Eye, EyeOff, FileUp, CreditCard, ImageIcon, ShieldCheck, File as FileIcon, AlertCircle, ChevronDown, Sun, Moon, Info } from 'lucide-react';
import { UserDocuments, Role } from '../types';

interface RegisterProps {
  onNavigate: (page: string) => void;
}

const REQUIRED_DOCS = [
    { id: 'aadhaarFront', label: 'Aadhaar Card (Front)', icon: CreditCard },
    { id: 'aadhaarBack', label: 'Aadhaar Card (Back)', icon: CreditCard }
];

export const Register: React.FC<RegisterProps> = ({ onNavigate }) => {
  const { register, theme, toggleTheme } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: Role.USER, // Strictly forced to USER
    mobile: '',
    whatsapp: '',
    address: '',
    state: '',
    city: '',
    pincode: '',
    password: '',
    confirmPassword: ''
  });

  const [documents, setDocuments] = useState<UserDocuments>({});
  const [docFileNames, setDocFileNames] = useState<Record<string, string>>({});
  const [selectedDocType, setSelectedDocType] = useState<string>(REQUIRED_DOCS[0].id);
  const [errors, setErrors] = useState<string[]>([]);

  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  const [showPasswordFeedback, setShowPasswordFeedback] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePassword = (pass: string) => {
    const criteria = {
        length: pass.length >= 8,
        upper: /[A-Z]/.test(pass),
        lower: /[a-z]/.test(pass),
        number: /[0-9]/.test(pass),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    };
    setPasswordCriteria(criteria);
    return Object.values(criteria).every(Boolean);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && selectedDocType) {
          const url = URL.createObjectURL(file);
          const field = selectedDocType as keyof UserDocuments;
          setDocuments(prev => ({ ...prev, [field]: url }));
          setDocFileNames(prev => ({ ...prev, [field]: file.name }));
          
          // Clear validation errors related to documents
          setErrors(prev => prev.filter(err => !err.toLowerCase().includes('missing documents')));
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    // Security check: Only USER role can register
    if (formData.role !== Role.USER) {
        newErrors.push("Unauthorized operation: Public registration is restricted to User role only.");
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.push("Passwords do not match");
    }

    if (!Object.values(passwordCriteria).every(Boolean)) {
        newErrors.push("Password does not meet security requirements");
    }

    const missing = REQUIRED_DOCS.filter(d => !documents[d.id as keyof UserDocuments]);
    if (missing.length > 0) {
        newErrors.push(`Missing documents: ${missing.map(m => m.label).join(', ')}`);
    }

    if (newErrors.length > 0) {
        setErrors(newErrors);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    
    const { confirmPassword, ...userData } = formData;
    
    register({
        ...userData as any,
        documents
    });
    alert('Registration successful! Our team will review your Aadhaar documents shortly.');
    onNavigate('login');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'password') {
        validatePassword(value);
    }
  };

  const currentDocLabel = REQUIRED_DOCS.find(d => d.id === selectedDocType)?.label || '';
  const currentFileName = docFileNames[selectedDocType];
  const isImage = currentFileName && /\.(jpg|jpeg|png|gif|webp)$/i.test(currentFileName);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4 py-16 relative">
      <button 
        onClick={toggleTheme}
        className="fixed top-6 right-6 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:scale-110 active:scale-95 transition-all z-50"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="max-w-4xl w-full bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl p-8 md:p-14 space-y-10 border border-gray-100 dark:border-gray-700 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20" />
        
        <button onClick={() => onNavigate('login')} className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-indigo-600 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
        </button>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left">
                <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">New Partner</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 font-medium">Join the True Vision network with Aadhaar verification</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full border border-emerald-100 dark:border-emerald-800">
                <ShieldCheck className="w-4 h-4" /> Secure Registration
            </div>
        </div>

        {/* Informative Restricted Notice */}
        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl flex items-start gap-4">
            <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-widest leading-relaxed">
                Notice: This registration portal is strictly for <span className="text-indigo-900 dark:text-white">Partner/User</span> accounts. Admin and Sales representatives must be authorized and created by the Super Admin through the internal control panel.
            </p>
        </div>

        {errors.length > 0 && (
            <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 p-6 rounded-[2rem] animate-slideDown">
                <div className="flex items-center gap-3 mb-4 text-rose-600 dark:text-rose-400">
                    <AlertCircle className="w-5 h-5" />
                    <h3 className="font-black uppercase text-xs tracking-widest">Action Required</h3>
                </div>
                <ul className="space-y-2">
                    {errors.map((err, i) => (
                        <li key={i} className="text-xs text-rose-500 font-bold flex items-center gap-2 uppercase tracking-tighter">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> {err}
                        </li>
                    ))}
                </ul>
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12">
            {/* Profile Section */}
            <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 border-b border-indigo-50 dark:border-indigo-900/30 pb-3 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] mr-2 shadow-lg">1</span>
                    Basic Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Legal Name</label>
                        <input name="name" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm" placeholder="Full Name" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Email ID</label>
                        <input name="email" type="email" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm" placeholder="email@address.com" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Mobile No.</label>
                        <input name="mobile" type="tel" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono shadow-sm" placeholder="Phone Number" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">WhatsApp Business</label>
                        <input name="whatsapp" type="tel" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono shadow-sm" placeholder="WhatsApp Number" />
                    </div>
                </div>
            </div>

            {/* KYC Section */}
            <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 border-b border-indigo-50 dark:border-indigo-900/30 pb-3 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] mr-2 shadow-lg">2</span>
                    KYC Verification (Aadhaar Only)
                </h3>

                <div className="bg-gray-50 dark:bg-gray-900/50 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 space-y-8">
                    <div className="max-w-md mx-auto space-y-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1 text-center block">Select Side to Upload</label>
                            <div className="relative">
                                <select 
                                    value={selectedDocType}
                                    onChange={(e) => setSelectedDocType(e.target.value)}
                                    className="w-full p-4 pr-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm font-bold appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                                >
                                    {REQUIRED_DOCS.map(doc => (
                                        <option key={doc.id} value={doc.id}>
                                            {doc.label} {documents[doc.id as keyof UserDocuments] ? '✓' : '(!)'}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className={`group relative border-4 border-dashed rounded-3xl transition-all h-48 flex flex-col items-center justify-center cursor-pointer overflow-hidden
                            ${documents[selectedDocType as keyof UserDocuments] ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 bg-white dark:bg-gray-800 shadow-inner'}`}>
                            
                            {documents[selectedDocType as keyof UserDocuments] ? (
                                <div className="flex flex-col items-center animate-fadeIn w-full h-full relative">
                                    {isImage ? (
                                        <img src={documents[selectedDocType as keyof UserDocuments]} className="absolute inset-0 w-full h-full object-cover" alt="Preview" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                                            <FileIcon className="w-12 h-12 text-indigo-500 mb-2" />
                                            <span className="text-[10px] font-black text-gray-500 uppercase truncate max-w-[200px]">{currentFileName}</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <FileUp className="w-8 h-8 text-white mb-2" />
                                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Replace {currentDocLabel}</span>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-2xl mb-3">
                                        <FileUp className="w-8 h-8 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                                    </div>
                                    <span className="text-xs font-black text-gray-500 group-hover:text-indigo-500 uppercase tracking-widest text-center px-4 leading-tight">
                                        Upload {currentDocLabel}
                                    </span>
                                    <p className="text-[9px] text-gray-400 mt-2 font-medium uppercase">Images, PDF, or DOC (Max 5MB)</p>
                                </>
                            )}
                            
                            <input 
                                type="file" 
                                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" 
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="flex justify-center gap-4 pt-4">
                        {REQUIRED_DOCS.map(doc => {
                            const isDone = !!documents[doc.id as keyof UserDocuments];
                            return (
                                <div key={doc.id} className={`flex-1 max-w-[150px] p-4 rounded-2xl border text-center transition-all ${isDone ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}>
                                    <div className="flex justify-center mb-1.5">
                                        {isDone ? <Check className="w-5 h-5 text-emerald-500" /> : <doc.icon className="w-5 h-5 text-gray-300" />}
                                    </div>
                                    <p className={`text-[10px] font-black uppercase tracking-tighter ${isDone ? 'text-emerald-600' : 'text-gray-400'}`}>
                                        {doc.label}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Address Section */}
            <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 border-b border-indigo-50 dark:border-indigo-900/30 pb-3 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] mr-2 shadow-lg">3</span>
                    Work Location
                </h3>
                <div className="space-y-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Street Address</label>
                        <input name="address" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Apartment, Street, Landmark" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">City</label>
                            <input name="city" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">State</label>
                            <input name="state" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Pincode</label>
                            <input name="pincode" onChange={handleChange} required className="w-full p-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono shadow-sm" placeholder="6-digits" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Security Section */}
            <div className="space-y-6 bg-gray-900 text-white p-8 md:p-12 rounded-[3rem] shadow-2xl relative">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 border-b border-white/5 pb-3 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] mr-2 shadow-lg">4</span>
                    Security Vault
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1.5 ml-1">Create Password</label>
                        <div className="relative">
                            <input name="password" type={showPassword ? "text" : "password"} onChange={handleChange} onFocus={() => setShowPasswordFeedback(true)} required className="w-full p-4 pr-12 rounded-2xl bg-white/5 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm" placeholder="••••••••" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1.5 ml-1">Confirm Password</label>
                        <div className="relative">
                            <input name="confirmPassword" type={showConfirmPassword ? "text" : "password"} onChange={handleChange} required className="w-full p-4 pr-12 rounded-2xl bg-white/5 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm" placeholder="••••••••" />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">{showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                        </div>
                    </div>
                </div>

                {showPasswordFeedback && (
                    <div className="mt-8 grid grid-cols-2 md:grid-cols-5 gap-4">
                        {[
                            { label: '8+ Characters', met: passwordCriteria.length },
                            { label: 'Uppercase', met: passwordCriteria.upper },
                            { label: 'Lowercase', met: passwordCriteria.lower },
                            { label: 'Number', met: passwordCriteria.number },
                            { label: 'Special Symbol', met: passwordCriteria.special }
                        ].map((c, i) => (
                            <div key={i} className={`p-3 rounded-xl border text-[8px] font-black uppercase tracking-widest transition-all text-center ${c.met ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                                {c.met ? <Check className="w-3 h-3 mx-auto mb-1" /> : <Lock className="w-3 h-3 mx-auto mb-1 opacity-20" />}
                                {c.label}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="pt-6">
                <button type="submit" className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-[0.2em] rounded-[1.5rem] shadow-2xl shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center group">
                    <UserPlus className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" /> 
                    Create Partner Account
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};
