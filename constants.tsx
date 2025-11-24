import { DashboardData, Strategy, Trade, CourseModule } from './types';

export const MOCK_DASHBOARD: DashboardData = {
  capitaleTotale: 12847.50,
  capitaleTotaleVariazione: 12.5,
  btcAccumulato: 0.1342,
  btcAccumulatoVariazione: 8.2,
  premioMedio30gg: 0.11,
  giorniAFreedom: 892,
  bonusAccumulati: 47.30
};

export const MOCK_STRATEGIES: Strategy[] = [
  {
    id: 1,
    name: "Conservative Growth",
    duration: 3,
    pac: 500,
    frequency: "monthly",
    currentCapital: 8500,
    performance: 12.5,
    status: "active",
    target: 0.10,
    reinvest: true,
    createdAt: "2024-01-15"
  },
  {
    id: 2,
    name: "Aggressive 15Y",
    duration: 15,
    pac: 1000,
    frequency: "weekly",
    currentCapital: 4347.50,
    performance: 15.2,
    status: "active",
    target: 0.25,
    reinvest: true,
    createdAt: "2024-06-20"
  }
];

export const MOCK_TRADES: Trade[] = [
  {
    id: 101,
    date: "2025-11-21",
    strategyId: 1,
    type: 'Sell Put',
    strike: 95000,
    premium: 11.40, 
    btcPrice: 97450,
    status: 'Open',
    isWarrantyTriggered: false,
    notes: "Standard entry based on low RSI"
  },
  {
    id: 102,
    date: "2025-11-20",
    strategyId: 2,
    type: 'Sell Put',
    strike: 94500,
    premium: 15.20, 
    btcPrice: 96800,
    status: 'Expired',
    isWarrantyTriggered: false,
    notes: ""
  },
  {
    id: 103,
    date: "2025-11-19",
    strategyId: 1,
    type: 'Sell Put',
    strike: 93000,
    premium: 6.80, 
    btcPrice: 92100,
    status: 'Assigned',
    isWarrantyTriggered: true,
    bonusAmount: 1.70,
    notes: "Assigned due to sudden drop"
  },
  {
    id: 104,
    date: "2025-11-18",
    strategyId: 2,
    type: 'Sell Call',
    strike: 98000,
    premium: 12.50, 
    btcPrice: 96500,
    status: 'Expired',
    isWarrantyTriggered: false,
    notes: ""
  },
  {
    id: 105,
    date: "2025-11-17",
    strategyId: 1,
    type: 'Sell Put',
    strike: 94000,
    premium: 9.20, 
    btcPrice: 95200,
    status: 'Expired',
    isWarrantyTriggered: false,
    notes: ""
  }
];

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 1,
    title: "Fondamenti Opzioni BTC",
    duration: "2 settimane",
    lessons: [
      { id: "1.1", title: "Cosa sono le opzioni", duration: "15 min", completed: true, locked: false },
      { id: "1.2", title: "Put vs Call", duration: "20 min", completed: true, locked: false },
      { id: "1.3", title: "Strike, Premium, Scadenza", duration: "25 min", completed: false, locked: false },
      { id: "1.4", title: "Greeks (Delta, Gamma, Theta)", duration: "30 min", completed: false, locked: true },
      { id: "1.5", title: "Quiz + Esercitazione Pratica", duration: "45 min", completed: false, locked: true },
    ]
  },
  {
    id: 2,
    title: "Wheel Strategy Deep Dive",
    duration: "3 settimane",
    lessons: [
      { id: "2.1", title: "Logica della Wheel Strategy", duration: "20 min", completed: false, locked: true },
      { id: "2.2", title: "Dual Investment 24h", duration: "25 min", completed: false, locked: true },
      { id: "2.3", title: "Gestione Assegnazioni", duration: "30 min", completed: false, locked: true },
      { id: "2.4", title: "Risk Management", duration: "25 min", completed: false, locked: true },
      { id: "2.5", title: "Ottimizzazione Strike Price", duration: "35 min", completed: false, locked: true },
    ]
  },
  {
    id: 3,
    title: "Interesse Composto & PAC",
    duration: "2 settimane",
    lessons: [
      { id: "3.1", title: "Potere interesse composto", duration: "15 min", completed: false, locked: true },
      { id: "3.2", title: "Piano Accumulo Capitale", duration: "20 min", completed: false, locked: true },
      { id: "3.3", title: "DCA + Premi Opzioni", duration: "25 min", completed: false, locked: true },
      { id: "3.4", title: "Proiezioni Lungo Termine", duration: "20 min", completed: false, locked: true },
    ]
  },
  {
    id: 4,
    title: "Strategia Libertà Finanziaria",
    duration: "2 settimane",
    lessons: [
      { id: "4.1", title: "Definire obiettivi finanziari", duration: "30 min", completed: false, locked: true },
      { id: "4.2", title: "Calcolare Freedom Number", duration: "45 min", completed: false, locked: true },
      { id: "4.3", title: "Gestione emotiva trading", duration: "30 min", completed: false, locked: true },
    ]
  }
];

// Fallback Chart Data (used only if no strategy selected)
export const GROWTH_DATA = [
  { name: 'Jan', value: 5000 },
  { name: 'Feb', value: 5600 },
  { name: 'Mar', value: 6300 },
  { name: 'Apr', value: 7100 },
  { name: 'May', value: 7900 },
  { name: 'Jun', value: 8800 },
  { name: 'Jul', value: 9800 },
  { name: 'Aug', value: 10900 },
  { name: 'Sep', value: 11500 },
  { name: 'Oct', value: 12100 },
  { name: 'Nov', value: 12847 },
];

export const ALLOCATION_DATA = [
  { name: 'USDT Cash', value: 45 },
  { name: 'BTC Held', value: 35 },
  { name: 'Pending Options', value: 20 },
];

export const SAFETY_SCORE_DATA = [
  { name: 'Safety', value: 88, fill: '#A855F7' }
];