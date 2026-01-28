import React, { useState, useEffect } from 'react';
import { AppProvider, useStore } from './store';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/AdminDashboard';
import { SalesDashboard } from './pages/SalesDashboard';
import { UserDashboard } from './pages/UserDashboard';
import { Role, Product } from './types';
import { Key, ArrowLeft, Send, Sparkles, UserPlus, CheckCircle, Tag, ShoppingCart, Globe, Info, Instagram, Ghost, ShoppingBag, Search, Lock, ChevronLeft, ChevronRight } from 'lucide-react';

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
      <img 
        key={currentIndex}
        src={images[currentIndex]} 
        className="w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-110" 
        alt="Product" 
      />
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

const ForgotPassword = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
    const { requestPasswordReset } = useStore();
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        requestPasswordReset(email);
        setIsSubmitted(true);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-6">
                <button onClick={() => onNavigate('login')} className="flex items-center text-gray-500 hover:text-indigo-600 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
                </button>
                <div className="text-center">
                    <div className="mx-auto w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mb-4">
                        <Key className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Reset Password</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
                        Enter your email address and we'll send a request to the admin to reset your password.
                    </p>
                </div>

                {isSubmitted ? (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
                        <h3 className="text-green-800 dark:text-green-400 font-semibold mb-1">Request Sent!</h3>
                        <p className="text-sm text-green-700 dark:text-green-300">
                            If an account exists for <b>{email}</b>, the admin will be notified to reset your password.
                        </p>
                        <button 
                            onClick={() => onNavigate('login')}
                            className="mt-4 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                            Return to Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                            <input 
                                type="email" 
                                required 
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <button 
                            type="submit" 
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow transition-transform active:scale-95 flex items-center justify-center"
                        >
                            <Send className="w-4 h-4 mr-2" /> Send Request
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

const PublicLeadForm = ({ referrerId, productId, onBack }: { referrerId: string, productId?: string | null, onBack?: () => void }) => {
    const { addLead, users, products } = useStore();
    const [submitted, setSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        whatsapp: '',
        instagram: '',
        snapchat: ''
    });

    const referrer = users.find(u => u.id === referrerId);
    const product = productId ? products.find(p => p.id === productId) : null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addLead({
            referrerId,
            ...formData,
            notes: product ? `Interested in Product: ${product.name} (₹${product.price})` : undefined
        });
        setSubmitted(true);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-12">
            <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-gray-800 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden relative">
                {onBack && (
                  <button onClick={onBack} className="absolute top-6 left-6 z-20 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-all">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                
                {/* Left: Product Info or Context */}
                <div className="bg-indigo-600 p-10 lg:p-14 text-white flex flex-col justify-between">
                    <div>
                        <div className="inline-flex items-center px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest mb-8">
                            {product ? <Tag className="w-3.5 h-3.5 mr-2" /> : <Sparkles className="w-3.5 h-3.5 mr-2" />} 
                            {product ? 'Exclusive Deal' : 'Partner Referral'}
                        </div>

                        {product ? (
                            <div className="animate-fadeIn">
                                <h1 className="text-4xl font-black uppercase tracking-tight mb-4 leading-none">{product.name}</h1>
                                <p className="text-indigo-100 text-lg mb-8 leading-relaxed opacity-90">{product.description}</p>
                                <div className="flex items-baseline gap-2 mb-8">
                                    <span className="text-sm opacity-60 uppercase font-black">Special Pricing</span>
                                    <span className="text-5xl font-black">₹{product.price.toLocaleString()}</span>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-full aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl border-4 border-indigo-500/30">
                                      <ProductSlideshow images={product.images || [product.image]} />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-fadeIn">
                                <h1 className="text-4xl font-black uppercase tracking-tight mb-4 leading-none">Join True Vision Sales</h1>
                                <p className="text-indigo-100 text-lg mb-8 leading-relaxed opacity-90">Start your journey with us and gain access to a world-class network of sales opportunities and growth.</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                        <Globe className="w-6 h-6 mb-2 opacity-50" />
                                        <p className="text-[10px] font-black uppercase tracking-widest">Global Reach</p>
                                    </div>
                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                        <CheckCircle className="w-6 h-6 mb-2 opacity-50" />
                                        <p className="text-[10px] font-black uppercase tracking-widest">Verified Partners</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/10">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Invited By</p>
                        <div className="flex items-center gap-3">
                            <img src={referrer?.avatar || `https://ui-avatars.com/api/?name=${referrer?.name}&background=fff&color=4f46e5`} className="w-10 h-10 rounded-full border-2 border-white/20" alt={referrer?.name} />
                            <div>
                                <p className="font-bold text-sm">{referrer?.name || 'Authorized Partner'}</p>
                                <p className="text-[10px] opacity-60 font-mono">{referrer?.id || referrerId}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Form */}
                <div className="p-10 lg:p-14 flex flex-col justify-center bg-white dark:bg-gray-800">
                    {submitted ? (
                        <div className="text-center py-12 animate-fadeIn">
                            <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-8">
                                <CheckCircle className="w-12 h-12 text-emerald-600" />
                            </div>
                            <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-4">Request Sent!</h2>
                            <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed mb-10">
                                Thank you for your interest. A representative from our team will contact you on your registered number shortly.
                            </p>
                            <button 
                                onClick={() => window.location.href = window.location.origin}
                                className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none active:scale-95"
                            >
                                Visit Website
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-10">
                                <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Express Interest</h2>
                                <p className="text-gray-500 dark:text-gray-400">Fill in your details to get a callback from our team.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-5">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Full Name</label>
                                        <input 
                                            type="text" required 
                                            className="w-full mt-1.5 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                                            placeholder="Rahul Sharma"
                                            value={formData.name}
                                            onChange={e => setFormData({...formData, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Mobile</label>
                                            <input 
                                                type="tel" required 
                                                className="w-full mt-1.5 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white text-sm outline-none shadow-sm"
                                                placeholder="Mobile Number"
                                                value={formData.mobile}
                                                onChange={e => setFormData({...formData, mobile: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">WhatsApp</label>
                                            <input 
                                                type="tel" required 
                                                className="w-full mt-1.5 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white text-sm outline-none shadow-sm"
                                                placeholder="WhatsApp Connect"
                                                value={formData.whatsapp}
                                                onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Email ID</label>
                                        <input 
                                            type="email" required 
                                            className="w-full mt-1.5 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white text-sm outline-none shadow-sm"
                                            placeholder="your@email.com"
                                            value={formData.email}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <button 
                                    type="submit"
                                    className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-indigo-100 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-3 mt-6 hover:bg-indigo-700"
                                >
                                    {product ? <ShoppingCart className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />} 
                                    {product ? 'Buy & Secure Bonus' : 'Join as Partner'}
                                </button>
                            </form>
                            
                            <div className="mt-10 p-5 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-start gap-4">
                                <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                                <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                                    By submitting, you agree to receive promotional and operational updates via WhatsApp/Email. Your data is encrypted and secure with True Vision Sales.
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const PublicCatalog = ({ referrerId }: { referrerId: string }) => {
  const { products, users } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const referrer = users.find(u => u.id === referrerId);
  const activeProducts = products.filter(p => p.status === 'Active' && p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (selectedProduct) {
      return <PublicLeadForm referrerId={referrerId} productId={selectedProduct.id} onBack={() => setSelectedProduct(null)} />;
  }

  return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <header className="bg-indigo-600 text-white py-12 px-6 shadow-2xl">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="text-center md:text-left">
                      <h1 className="text-4xl font-black uppercase tracking-tighter">Partner Showcase</h1>
                      <div className="flex items-center gap-3 mt-4 justify-center md:justify-start">
                          <img src={referrer?.avatar || `https://ui-avatars.com/api/?name=${referrer?.name}`} className="w-8 h-8 rounded-full border-2 border-white/20" />
                          <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Recommended by {referrer?.name}</p>
                      </div>
                  </div>
                  <div className="relative w-full max-w-md">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
                      <input 
                        placeholder="Search our premium collection..." 
                        className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/20 rounded-2xl outline-none focus:ring-4 focus:ring-white/10 text-white placeholder-white/50 backdrop-blur-md transition-all font-bold"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                  </div>
              </div>
          </header>

          <main className="max-w-7xl mx-auto py-16 px-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                  {activeProducts.map(p => (
                      <div key={p.id} className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 overflow-hidden group shadow-sm hover:shadow-2xl transition-all flex flex-col hover:-translate-y-2 duration-500">
                          <div className="aspect-[9/16] overflow-hidden relative border-b border-gray-50 dark:border-gray-800">
                              <ProductSlideshow images={p.images || [p.image]} />
                              <div className="absolute top-5 left-5 bg-indigo-600 text-white text-[9px] font-black uppercase px-3 py-1.5 rounded-xl shadow-2xl z-10 tracking-widest">
                                  {p.category}
                              </div>
                          </div>
                          <div className="p-8 flex-1 flex flex-col">
                              <h3 className="font-black text-xl text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 transition-colors uppercase tracking-tighter">{p.name}</h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-8 leading-relaxed font-medium">{p.description}</p>
                              
                              <div className="mt-auto">
                                  <div className="flex items-center justify-between mb-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                                      <div className="flex flex-col">
                                          {p.discountPrice ? (
                                              <div className="flex flex-col">
                                                  <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{p.discountPrice.toLocaleString()}</span>
                                                  <span className="text-[11px] text-gray-400 line-through font-bold decoration-rose-500/50">₹{p.price.toLocaleString()}</span>
                                              </div>
                                          ) : (
                                              <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{p.price.toLocaleString()}</span>
                                          )}
                                      </div>
                                  </div>
                                  <button 
                                      onClick={() => setSelectedProduct(p)}
                                      className="w-full py-5 bg-indigo-600 text-white rounded-[1.75rem] font-black uppercase text-[10px] tracking-[0.3em] hover:bg-indigo-700 transition-all active:scale-95 shadow-xl shadow-indigo-100 dark:shadow-none flex items-center justify-center gap-3"
                                  >
                                      Buy Now
                                  </button>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </main>
      </div>
  );
};

const AppContent = () => {
  const { currentUser } = useStore();
  const [authPage, setAuthPage] = useState<'login' | 'register' | 'forgot-password' | 'public-form' | 'public-catalog'>('login');
  const [referrerId, setReferrerId] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);

  useEffect(() => {
    // Robust Pathname Detection (Fixed for Netlify 404/Direct Link)
    const path = window.location.pathname.toLowerCase().replace(/^\/|\/$/g, '');
    if (path === 'register') {
        setAuthPage('register');
    } else if (path === 'forgot-password') {
        setAuthPage('forgot-password');
    }

    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    const prod = params.get('prod');
    const mode = params.get('mode');
    
    if (ref) {
        setReferrerId(ref);
        if (mode === 'catalog') {
            setAuthPage('public-catalog');
        } else {
            setProductId(prod);
            setAuthPage('public-form');
        }
    }
  }, []);

  const handleNavigate = (page: string) => {
    // Update the URL without reloading to keep path clean
    window.history.pushState({}, '', `/${page}`);
    setAuthPage(page as any);
  };

  if (authPage === 'public-catalog' && referrerId) {
      return <PublicCatalog referrerId={referrerId} />;
  }

  if (authPage === 'public-form' && referrerId) {
      return <PublicLeadForm referrerId={referrerId} productId={productId} />;
  }

  if (!currentUser) {
    if (authPage === 'register') return <Register onNavigate={handleNavigate} />;
    if (authPage === 'forgot-password') return <ForgotPassword onNavigate={handleNavigate} />;
    return <Login onNavigate={handleNavigate} />;
  }

  return (
    <Layout>
      {currentUser.role === Role.ADMIN && <AdminDashboard />}
      {currentUser.role === Role.SALES && <SalesDashboard />}
      {currentUser.role === Role.USER && <UserDashboard />}
    </Layout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}