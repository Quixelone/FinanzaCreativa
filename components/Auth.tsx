
import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { LayoutDashboard, Lock, Mail, Loader2, AlertCircle, ArrowRight, Zap, HelpCircle, Copy, Check, X, ExternalLink, Rocket, Shield, TrendingUp, KeyRound, Globe, AlertTriangle } from 'lucide-react';

interface AuthProps {
  onGuestLogin: () => void;
}

export default function Auth({ onGuestLogin }: AuthProps) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [helpTab, setHelpTab] = useState<'publish' | 'mismatch' | '403' | '400'>('publish'); 
  const [copied, setCopied] = useState(false);
  const [currentOrigin, setCurrentOrigin] = useState('');

  // URL specifico del progetto Supabase
  const PROJECT_REF = "tzorfzsdhyceyumhlfdp";
  const SUPABASE_CALLBACK_URL = `https://${PROJECT_REF}.supabase.co/auth/v1/callback`;

  // Detect environment
  const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  useEffect(() => {
    if (typeof window !== 'undefined') {
       setCurrentOrigin(window.location.origin);
    }

    const handleHashError = () => {
      const hash = window.location.hash;
      if (hash && hash.includes('error=')) {
        const params = new URLSearchParams(hash.substring(1));
        const errorDescription = params.get('error_description');
        const errorCode = params.get('error_code');
        
        if (errorDescription) {
          setErrorMsg(decodeURIComponent(errorDescription).replace(/\+/g, ' '));
          window.history.replaceState(null, '', window.location.pathname);
          setShowHelp(true);
        } else if (errorCode) {
           if (errorCode === '403' || errorCode === 'access_denied') {
             setErrorMsg("Errore 403: Accesso Negato da Google. Prova la soluzione 'Pubblica App'.");
             setShowHelp(true);
             setHelpTab('publish');
           } else {
             setErrorMsg(`Errore: ${errorCode}.`);
             setShowHelp(true);
           }
        }
      }
    };

    handleHashError();
  }, []);

  // Dynamic callback URL based on current window location
  const getRedirectUrl = () => {
     // Remove trailing slash if present
     return window.location.origin.replace(/\/$/, '');
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) {
      setErrorMsg("Configurazione Supabase mancante. Inserisci URL e Key in lib/supabase.ts");
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert('Controlla la tua email per il link di conferma!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    if (!isConfigured) {
      setErrorMsg("Configurazione Supabase mancante.");
      return;
    }
    setLoading(true);
    setErrorMsg('');
    
    const redirectUrl = getRedirectUrl();
    console.log(`Initiating ${provider} login. Redirecting to: ${redirectUrl}`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      if (error) throw error;
    } catch (error: any) {
      console.error("Social login error:", error);
      setErrorMsg(error.message || `Errore login ${provider}.`);
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-dark-900 flex font-sans overflow-hidden">
      
      {/* LEFT SIDE: Form Section */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 lg:p-16 relative z-10">
        
        <div className="lg:hidden absolute top-8 left-8 flex items-center gap-2">
           <div className="w-8 h-8 bg-accent-purple rounded-lg flex items-center justify-center text-white">
             <LayoutDashboard size={18} />
           </div>
           <span className="font-bold text-white text-lg">FinanzaCreativa</span>
        </div>

        <div className="max-w-md w-full space-y-6 animate-fade-in relative">
          
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
              {isSignUp ? 'Inizia il viaggio.' : 'Bentornato.'}
            </h1>
            <p className="text-slate-400 text-lg">
              {isSignUp 
                ? 'Crea il tuo account e automatizza la tua libertà finanziaria.' 
                : 'Accedi alla tua dashboard di trading professionale.'}
            </p>
          </div>

          {/* CONFIGURATION CHECKER / WARNING FOR DEPLOYMENT */}
          {!isLocalhost && (
             <div className="bg-amber-500/10 border border-amber-500/30 p-5 rounded-xl text-sm mb-6 animate-in fade-in slide-in-from-top-4 shadow-lg shadow-amber-900/10">
                <div className="flex items-start gap-3 mb-4">
                   <div className="bg-amber-500/20 p-2 rounded-lg text-amber-500">
                      <AlertTriangle size={24} />
                   </div>
                   <div>
                      <div className="text-amber-200 font-bold text-base">Configurazione Google Login Richiesta</div>
                      <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                         Se vedi l'errore <strong>redirect_uri_mismatch</strong> su Google, manca un collegamento tra Google Cloud e Supabase.
                         Esegui questi 2 passaggi per risolvere:
                      </p>
                   </div>
                </div>

                <div className="space-y-4">
                   {/* STEP 1: GOOGLE CONSOLE */}
                   <div className="bg-dark-900/50 p-3 rounded-lg border border-amber-500/20 relative group">
                      <div className="text-xs font-bold text-amber-500 uppercase mb-2 flex items-center gap-2">
                         <div className="w-5 h-5 rounded-full bg-amber-500 text-black flex items-center justify-center font-bold text-[10px]">1</div>
                         Google Cloud Console
                      </div>
                      <p className="text-[10px] text-slate-400 mb-2">
                         Incolla questo URL in: <strong>APIs & Services &gt; Credentials &gt; OAuth 2.0 Client IDs &gt; Authorized redirect URIs</strong>
                      </p>
                      <div className="flex items-center gap-2 bg-black/40 p-2.5 rounded border border-amber-500/20 group-hover:border-amber-500/40 transition-colors">
                         <code className="flex-1 text-[11px] font-mono text-white break-all select-all">
                            {SUPABASE_CALLBACK_URL}
                         </code>
                         <button onClick={() => copyText(SUPABASE_CALLBACK_URL)} className="text-slate-400 hover:text-white hover:bg-white/10 p-1 rounded transition-all" title="Copia">
                            {copied ? <Check size={16} className="text-green-500"/> : <Copy size={16}/>}
                         </button>
                      </div>
                   </div>

                   {/* STEP 2: SUPABASE */}
                   <div className="bg-dark-900/50 p-3 rounded-lg border border-blue-500/20 relative group">
                      <div className="text-xs font-bold text-blue-400 uppercase mb-2 flex items-center gap-2">
                         <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-[10px]">2</div>
                         Supabase Dashboard
                      </div>
                      <p className="text-[10px] text-slate-400 mb-2">
                         Incolla questo URL in: <strong>Authentication &gt; URL Configuration &gt; Redirect URLs</strong>
                      </p>
                      <div className="flex items-center gap-2 bg-black/40 p-2.5 rounded border border-blue-500/20 group-hover:border-blue-500/40 transition-colors">
                         <code className="flex-1 text-[11px] font-mono text-white break-all select-all">
                            {currentOrigin}
                         </code>
                         <button onClick={() => copyText(currentOrigin)} className="text-slate-400 hover:text-white hover:bg-white/10 p-1 rounded transition-all" title="Copia">
                            {copied ? <Check size={16} className="text-green-500"/> : <Copy size={16}/>}
                         </button>
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* Error Alert */}
          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm animate-in slide-in-from-top-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-1">Errore Rilevato</span>
                {errorMsg}
              </div>
            </div>
          )}
          
          {/* Guest Mode Prominent Button */}
          <button 
            onClick={onGuestLogin}
            className="w-full p-4 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-500/40 rounded-xl flex items-center justify-between group transition-all animate-in slide-in-from-top-2 shadow-lg shadow-blue-900/10"
          >
             <div className="flex items-center gap-3 text-blue-400">
                <div className="p-2 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                   <LayoutDashboard size={20} />
                </div>
                <div className="text-left">
                   <div className="font-bold text-blue-300 group-hover:text-blue-200">Entra come Ospite</div>
                   <div className="text-xs text-blue-400/70">Usa l'app subito (senza login)</div>
                </div>
             </div>
             <ArrowRight size={18} className="text-blue-500 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleSocialLogin('google')}
              disabled={loading}
              type="button"
              className="flex items-center justify-center gap-2 bg-white text-dark-900 hover:bg-gray-100 border border-transparent py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden shadow-lg shadow-white/5"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span className="font-bold text-sm">Google</span>
            </button>
            <button 
              onClick={() => handleSocialLogin('apple')}
              disabled={loading}
              type="button"
              className="flex items-center justify-center gap-2 bg-dark-800 hover:bg-dark-700 border border-dark-700 hover:border-dark-600 text-white py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-.9 3.66-.87 2.05.07 3.4.85 4.15 1.92-3.25 1.92-2.73 5.83.68 7.23-.57 1.64-1.42 3.25-2.74 4.56-.52.55-1.03 1.01-1.83 1.39zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.29-2.12 4.38-3.74 4.25z" />
              </svg>
              <span className="font-medium text-sm">Apple</span>
            </button>
          </div>

          <div className="relative flex py-3 items-center">
            <div className="flex-grow border-t border-dark-700/50"></div>
            <span className="flex-shrink-0 mx-4 text-xs text-slate-500 uppercase font-medium tracking-wider">O continua con email</span>
            <div className="flex-grow border-t border-dark-700/50"></div>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
              <div className="relative group">
                <div className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-accent-purple transition-colors">
                  <Mail size={20} />
                </div>
                <input
                  type="email"
                  required
                  className="w-full bg-dark-800 border border-dark-700 hover:border-dark-600 focus:border-accent-purple rounded-xl py-3.5 pl-12 pr-4 text-white outline-none transition-all shadow-sm"
                  placeholder="nome@esempio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between ml-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                {!isSignUp && (
                  <a href="#" className="text-xs text-accent-purple hover:text-purple-400 font-medium transition-colors">
                    Password dimenticata?
                  </a>
                )}
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-accent-purple transition-colors">
                  <Lock size={20} />
                </div>
                <input
                  type="password"
                  required
                  className="w-full bg-dark-800 border border-dark-700 hover:border-dark-600 focus:border-accent-purple rounded-xl py-3.5 pl-12 pr-4 text-white outline-none transition-all shadow-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full group relative overflow-hidden bg-gradient-to-r from-accent-purple to-blue-600 text-white font-bold py-4 rounded-xl transition-all hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] flex justify-center items-center mt-4"
            >
              <span className="relative z-10 flex items-center gap-2">
                {loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    {isSignUp ? 'Crea Account' : 'Accedi alla Dashboard'}
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          <div className="pt-4 text-center lg:text-left">
            <p className="text-slate-500 text-sm">
              {isSignUp ? 'Hai già un account?' : 'Non hai ancora un account?'}
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="ml-2 text-white font-bold hover:text-accent-purple underline decoration-dark-700 underline-offset-4 hover:decoration-accent-purple transition-all"
              >
                {isSignUp ? 'Accedi qui' : 'Registrati ora'}
              </button>
            </p>
          </div>
          
          {/* HELP SECTION */}
          <div className="mt-8 border-t border-dark-700/50 pt-6">
             <button 
               onClick={() => setShowHelp(!showHelp)}
               className="text-xs flex items-center gap-2 text-slate-500 hover:text-white transition-colors mx-auto lg:mx-0 w-full justify-center lg:justify-start"
             >
                <HelpCircle size={14} />
                Problemi con Login Google? (Soluzioni)
             </button>

             {showHelp && (
               <div className="mt-4 bg-dark-900 border border-dark-700 rounded-xl animate-in fade-in slide-in-from-top-2 relative shadow-xl overflow-hidden">
                  <button 
                    onClick={() => setShowHelp(false)} 
                    className="absolute top-3 right-3 text-slate-500 hover:text-white z-10"
                  >
                    <X size={16} />
                  </button>
                  
                  {/* Tab Header */}
                  <div className="flex border-b border-dark-700 overflow-x-auto">
                     <button 
                       onClick={() => setHelpTab('publish')}
                       className={`flex-1 py-3 px-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${helpTab === 'publish' ? 'border-accent-purple text-white bg-dark-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                     >
                       1. Pubblica App (Soluzione)
                     </button>
                     <button 
                       onClick={() => setHelpTab('mismatch')}
                       className={`flex-1 py-3 px-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${helpTab === 'mismatch' ? 'border-accent-purple text-white bg-dark-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                     >
                       2. ID Match
                     </button>
                     <button 
                       onClick={() => setHelpTab('400')}
                       className={`flex-1 py-3 px-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${helpTab === '400' ? 'border-accent-purple text-white bg-dark-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                     >
                       3. Redirect URL
                     </button>
                  </div>

                  <div className="p-4 space-y-4">

                    {/* PUBLISH APP (Best Fix) */}
                    {helpTab === 'publish' && (
                      <div className="space-y-3 animate-fade-in">
                         <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg text-xs text-emerald-200">
                            <strong>Soluzione Rapida:</strong> Se ricevi "Accesso bloccato" o errori 403 anche se l'email è nella lista.
                         </div>
                         <ul className="space-y-2 text-xs text-slate-300">
                            <li className="flex gap-2 items-start bg-dark-800 p-2 rounded border border-dark-700">
                               <Rocket size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                               <div>
                                  <span className="font-bold text-white">Pubblica l'App su Google:</span>
                                  <br/>
                                  1. Vai su <strong>Google Cloud Console</strong> &gt; <strong>OAuth consent screen</strong>.
                                  <br/>
                                  2. Sotto "Publishing status", clicca il pulsante <strong>PUBLISH APP</strong> (o "Conferma pubblicazione").
                                  <br/>
                                  3. Conferma la scelta (Push to production).
                               </div>
                            </li>
                            <div className="text-[10px] text-slate-500 italic mt-1">
                               Questo rimuove immediatamente il blocco "Test Users" e permette a chiunque (incluso te) di accedere. Non richiede verifica per uso personale.
                            </div>
                         </ul>
                      </div>
                    )}

                    {/* MISMATCH (New Client ID Issue) */}
                    {helpTab === 'mismatch' && (
                      <div className="space-y-3 animate-fade-in">
                         <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg text-xs text-blue-200">
                            <strong>Verifica ID:</strong> Hai creato una nuova credenziale in Google, ma Supabase potrebbe usare quella vecchia.
                         </div>
                         
                         <ul className="space-y-2 text-xs text-slate-300">
                            <li className="flex gap-2 items-start bg-dark-800 p-2 rounded border border-dark-700">
                               <KeyRound size={14} className="text-accent-purple shrink-0 mt-0.5" />
                               <div>
                                  <span className="font-bold text-white">Verifica su Supabase:</span> 
                                  <br/>
                                  Vai su <span className="text-slate-400">Authentication &gt; Providers &gt; Google</span>.
                               </div>
                            </li>
                            <li className="flex gap-2 items-start bg-dark-800 p-2 rounded border border-dark-700">
                               <Check size={14} className="text-green-500 shrink-0 mt-0.5" />
                               <div>
                                  <span className="font-bold text-white">Controlla il Client ID:</span>
                                  <br/>
                                  Assicurati che il Client ID in Supabase termini con <span className="text-white font-mono bg-white/10 px-1">...556ae.apps.googleusercontent.com</span>.
                               </div>
                            </li>
                         </ul>
                      </div>
                    )}

                    {/* 400 Content (Redirect URI) */}
                    {helpTab === '400' && (
                      <div className="space-y-3 animate-fade-in">
                         <div className="text-xs font-bold text-blue-400 uppercase mb-1 flex justify-between">
                            A. Google Cloud (Callback)
                         </div>
                         <p className="text-[10px] text-slate-400 mb-2">
                            In Authorized redirect URIs DEVE esserci questo URL Supabase:
                         </p>
                         <div className="flex items-center gap-2 bg-black/50 p-2 rounded border border-dark-700">
                            <code className="flex-1 text-[10px] font-mono text-green-400 break-all select-all">
                               {SUPABASE_CALLBACK_URL}
                            </code>
                            <button onClick={() => copyText(SUPABASE_CALLBACK_URL)} className="text-slate-500 hover:text-white">
                                {copied ? <Check size={14} className="text-green-500"/> : <Copy size={14}/>}
                            </button>
                        </div>

                        <div className="h-px bg-dark-700 my-2"></div>

                        <div className="text-xs font-bold text-emerald-400 uppercase mb-1">B. Supabase (Redirect URLs)</div>
                        <p className="text-[10px] text-slate-400 mb-2">
                            IMPORTANTE: Stai usando un URL di preview/deploy. Devi aggiungerlo in <strong>Supabase &gt; Authentication &gt; URL Configuration &gt; Redirect URLs</strong>.
                        </p>
                        <div className="flex items-center gap-2 bg-black/50 p-2 rounded border border-dark-700">
                            <Globe size={14} className="text-blue-400 shrink-0" />
                            <code className="flex-1 text-[10px] font-mono text-white break-all select-all">
                               {currentOrigin}
                            </code>
                            <button onClick={() => copyText(currentOrigin)} className="text-slate-500 hover:text-white">
                                <Copy size={14}/>
                            </button>
                        </div>
                      </div>
                    )}
                  </div>
               </div>
             )}
          </div>

        </div>
        
        <div className="absolute bottom-8 text-center lg:text-left w-full px-16 text-xs text-slate-600">
          © 2024 FinanzaCreativa.live - v1.7 Fix
        </div>
      </div>

      {/* RIGHT SIDE: Visuals */}
      <div className="hidden lg:flex w-1/2 bg-dark-800 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-purple-900/40 via-dark-900 to-dark-900"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-purple/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        
        <div className="relative z-10 w-[420px] bg-dark-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-500 hover:scale-105 cursor-default">
           <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-purple to-blue-600 flex items-center justify-center text-white shadow-lg">
                    <Zap size={20} fill="currentColor" />
                 </div>
                 <div>
                    <div className="text-white font-bold text-sm">FinanzaCreativa</div>
                    <div className="text-xs text-green-400 flex items-center gap-1">
                       <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                       System Live v1.7
                    </div>
                 </div>
              </div>
              <div className="text-xs font-mono text-slate-500 bg-dark-800 px-2 py-1 rounded border border-white/5">BTC-WHEEL</div>
           </div>

           <div className="space-y-3 mb-6">
              <div className="flex items-end justify-between px-1">
                 <div className="w-4 bg-dark-800 h-12 rounded-t-sm"></div>
                 <div className="w-4 bg-dark-700 h-16 rounded-t-sm"></div>
                 <div className="w-4 bg-dark-700 h-10 rounded-t-sm"></div>
                 <div className="w-4 bg-accent-purple h-24 rounded-t-sm shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
                 <div className="w-4 bg-dark-700 h-14 rounded-t-sm"></div>
                 <div className="w-4 bg-dark-800 h-20 rounded-t-sm"></div>
                 <div className="w-4 bg-dark-700 h-16 rounded-t-sm"></div>
              </div>
              <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-dark-800/50 rounded-xl p-3 border border-white/5">
                 <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <Shield size={12} /> Garanzia
                 </div>
                 <div className="text-white font-bold text-lg">0.10%</div>
                 <div className="text-[10px] text-slate-500">Daily Protected</div>
              </div>
              <div className="bg-dark-800/50 rounded-xl p-3 border border-white/5">
                 <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                    <TrendingUp size={12} /> Proiezione
                 </div>
                 <div className="text-emerald-400 font-bold text-lg">+12.4%</div>
                 <div className="text-[10px] text-slate-500">Annual Yield</div>
              </div>
           </div>
        </div>

        <div className="absolute bottom-12 left-0 right-0 text-center px-12">
           <p className="text-white font-medium text-lg">"L'interesse composto è l'ottava meraviglia del mondo."</p>
           <p className="text-slate-500 text-sm mt-2">- Albert Einstein</p>
        </div>
      </div>
    </div>
  );
}
