import { createClient } from '@supabase/supabase-js';

// Helper to safely access environment variables in different build environments
const getEnvVar = (key: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  return '';
};

const getConfig = (baseKey: string) => {
  const reactApp = getEnvVar(`REACT_APP_${baseKey}`);
  if (reactApp) return reactApp;
  const vite = getEnvVar(`VITE_${baseKey}`);
  if (vite) return vite;
  const next = getEnvVar(`NEXT_PUBLIC_${baseKey}`);
  if (next) return next;
  return '';
}

// ------------------------------------------------------------------
// CONFIGURAZIONE CORRETTA (Recuperata dai dati forniti)
// ------------------------------------------------------------------
// Ho recuperato il Project ID "tzorfzsdhyceyumhlfdp" dalla chiave che avevi inserito.
// Ho rimosso la "Service Role Key" che avevi inserito (NON USARLA MAI NEL FRONTEND, è segreta!).
// Ho impostato la "Anon Key" corretta.
// ------------------------------------------------------------------

const HARDCODED_URL = "https://tzorfzsdhyceyumhlfdp.supabase.co";
const HARDCODED_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR6b3JmenNkaHljZXl1bWhsZmRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYxMDMyMDksImV4cCI6MjA2MTY3OTIwOX0.2qCFMZpdXEyLKitpoB9BvgSxz2YEKMSsbb4Q0GVP4Cw";

const rawSupabaseUrl = HARDCODED_URL || getConfig('SUPABASE_URL'); 
const rawSupabaseAnonKey = HARDCODED_KEY || getConfig('SUPABASE_ANON_KEY'); 

const isValidUrl = (url: string) => {
  try {
    if (!url || url.includes('INSERISCI') || url.length < 10) return false;
    // Deve iniziare rigorosamente con http:// o https://
    return url.trim().startsWith('http');
  } catch {
    return false;
  }
};

// Verifica configurazione
const urlValid = isValidUrl(rawSupabaseUrl);
const keyValid = rawSupabaseAnonKey && rawSupabaseAnonKey.length > 20;

export const isConfigured = urlValid && keyValid;

// Log di debug per aiutare l'utente
console.log("--- SUPABASE DEBUG ---");
console.log(`URL Configurato: ${rawSupabaseUrl ? (urlValid ? '✅ Valido' : '❌ Non valido (deve iniziare con https://)') : '❌ Mancante'}`);
console.log(`Key Configurata: ${rawSupabaseAnonKey ? (keyValid ? '✅ Presente' : '❌ Troppo corta/Errata') : '❌ Mancante'}`);

if (!isConfigured) {
  console.warn("⚠️ App in modalità DEMO/OFFLINE. Configura le chiavi in lib/supabase.ts");
}

// Fallback sicuro per evitare crash se l'URL è sbagliato
const supabaseUrl = isConfigured ? rawSupabaseUrl : 'https://placeholder.supabase.co';
const supabaseAnonKey = isConfigured ? rawSupabaseAnonKey : 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);