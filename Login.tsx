
import React, { useState } from 'react';
import { useStore } from '../store';
import { Role } from '../types';
import { LogIn, Lock, Mail, Sun, Moon, Info, RefreshCw } from 'lucide-react';

interface LoginProps {
  onNavigate: (page: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { login, theme, toggleTheme } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.USER);
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsAuthenticating(true);
    
    // Slight delay for visual verification feedback
    setTimeout(() => {
        if (login(email, role, password)) {
            // Success handled by state change in App.tsx
        } else {
            setError('Invalid protocol or identity mismatch. Try password "password".');
            setIsAuthenticating(false);
        }
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4 relative transition-colors duration-500">
      <button 
        onClick={toggleTheme}
        className="fixed top-6 right-6 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:scale-110 active:scale-95 transition-all z-50"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl p-10 md:p-12 space-y-8 border border-gray-100 dark:border-gray-700 animate-slideUp">
        <div className="text-center">
          <h1 className="text-4xl font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">True Vision</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-3 text-xs font-black uppercase tracking-[0.3em]">Access Console</p>
        </div>

        {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 text-rose-600 dark:text-rose-400 rounded-2xl text-[10px] text-center font-black uppercase tracking-wider animate-shake">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1">Identity Protocol</label>
                <div className="grid grid-cols-3 gap-2">
                    {[Role.ADMIN, Role.SALES, Role.USER].map((r) => (
                        <button
                            key={r}
                            type="button"
                            disabled={isAuthenticating}
                            onClick={() => setRole(r)}
                            className={`py-3 text-[9px] font-black uppercase rounded-xl transition-all border ${
                                role === r 
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' 
                                : 'bg-gray-50 dark:bg-gray-700/50 text-gray-400 dark:text-gray-500 border-transparent hover:border-gray-200'
                            }`}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-4">
                <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                    <input 
                        type="email" 
                        placeholder="Authorized Email" 
                        disabled={isAuthenticating}
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-bold shadow-inner transition-all"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                    <input 
                        type="password" 
                        placeholder="Security Key" 
                        disabled={isAuthenticating}
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm font-bold shadow-inner transition-all"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </div>
            </div>

            <button 
                type="submit" 
                disabled={isAuthenticating}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-[0.2em] rounded-2xl shadow-2xl shadow-indigo-100 dark:shadow-none transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
            >
                {isAuthenticating ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                    <>
                        <LogIn className="w-5 h-5 mr-3" /> Authorize Session
                    </>
                )}
            </button>
        </form>

        <div className="flex flex-col gap-5 pt-4">
            <div className="flex items-center justify-between text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-widest px-1">
                <button onClick={() => !isAuthenticating && onNavigate('forgot-password')} className="hover:text-indigo-700 transition-colors">Credential Recovery</button>
                <button onClick={() => !isAuthenticating && onNavigate('register')} className="bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-all">New Partner Request</button>
            </div>
            
            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-start gap-3">
                <Info className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight leading-relaxed">
                    Note: Public onboarding is restricted to Partner entities. Administrative roles are provisioned by the Super Admin persona.
                </p>
            </div>
        </div>

        <div className="text-[8px] text-gray-400 text-center uppercase tracking-[0.4em] font-black opacity-30">
            Secure Node V4.0
        </div>
      </div>
    </div>
  );
};
