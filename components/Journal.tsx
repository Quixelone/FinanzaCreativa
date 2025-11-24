
import React, { useState, useMemo, useEffect } from 'react';
import { Save, CheckCircle, X, Calculator, Calendar, AlertTriangle, ArrowRight, Plus, Pencil, Trash2, RotateCcw, Loader2, Info, PlusCircle, Link2, RefreshCw, Download, DollarSign, ExternalLink } from 'lucide-react';
import { Trade, Strategy } from '../types';
import { pionex, PionexOrder } from '../services/pionex';

interface JournalProps {
  strategies: Strategy[];
  trades: Trade[];
  onAddTrade: (trade: Trade) => Promise<void>;
  onUpdateTrade: (trade: Trade) => Promise<void>;
  onDeleteTrade: (id: number) => Promise<void>;
  onTriggerSchemaError?: (errorMsg: string) => void;
}

const Journal: React.FC<JournalProps> = ({ strategies, trades, onAddTrade, onUpdateTrade, onDeleteTrade, onTriggerSchemaError }) => {
  const [showWarrantyModal, setShowWarrantyModal] = useState(false);
  const [lastBonus, setLastBonus] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Pionex State
  const [showPionexModal, setShowPionexModal] = useState(false);
  const [pionexLoading, setPionexLoading] = useState(false);
  const [pionexOrders, setPionexOrders] = useState<PionexOrder[]>([]);
  const [isPionexConnected, setIsPionexConnected] = useState(pionex.checkConnection());

  // Editing State
  const [editingId, setEditingId] = useState<number | null>(null);

  // Mobile Wizard State
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);

  // Form State
  const [form, setForm] = useState({
    strategyId: strategies.length > 0 ? (strategies[0].id || 0) : 0,
    type: 'Sell Put' as 'Sell Put' | 'Sell Call',
    strike: '',
    premium: '',
    btcPrice: '97450',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Sync form strategy selection when strategies data loads
  useEffect(() => {
    if (strategies.length > 0 && !editingId) {
      // If current strategyId is not in list, default to first
      const currentId = Number(form.strategyId);
      const currentStrategyExists = strategies.some(s => s.id === currentId);
      
      if (!currentStrategyExists && strategies[0].id) {
        setForm(prev => ({ ...prev, strategyId: strategies[0].id || 0 }));
      }
    }
  }, [strategies, form.strategyId, editingId]);

  const selectedStrategy = useMemo(() => 
    strategies.find(s => s.id === Number(form.strategyId)), 
  [form.strategyId, strategies]);

  const capital = selectedStrategy ? selectedStrategy.currentCapital : 0;
  const premiumVal = parseFloat(form.premium) || 0;
  const premiumPercentage = capital > 0 ? (premiumVal / capital) * 100 : 0;
  const guaranteedRate = 0.10;
  const isBelowGuarantee = premiumVal > 0 && premiumPercentage < guaranteedRate;
  
  const potentialBonus = isBelowGuarantee 
    ? ((guaranteedRate - premiumPercentage) / 100) * capital 
    : 0;

  // --- PIONEX HANDLERS ---
  const handleConnectPionex = () => {
    const apiKey = prompt("Inserisci la tua Pionex API Key (Read-Only consigliata):");
    if (!apiKey) return;
    
    const apiSecret = prompt("Inserisci il tuo Pionex API Secret:");
    if (!apiSecret) return;

    pionex.configure(apiKey, apiSecret);
    setIsPionexConnected(true);
    alert("Credenziali salvate localmente. Se la connessione fallisce per CORS, usa un'estensione browser o un proxy.");
  };

  const handleDisconnectPionex = () => {
    pionex.disconnect();
    setIsPionexConnected(false);
  };

  const fetchPionexHistory = async () => {
    if (!isPionexConnected) return;
    setPionexLoading(true);
    try {
      const orders = await pionex.getHistory();
      setPionexOrders(orders);
    } catch (e) {
      console.error(e);
      alert("Errore nel recupero dati. Assicurati che le API Key siano corrette e abbiano i permessi di lettura.");
    } finally {
      setPionexLoading(false);
    }
  };

  const handleImportOrder = (order: PionexOrder) => {
    // Map Pionex data to Form
    const tradeDate = new Date(order.createTime).toISOString().split('T')[0];
    const type = order.side === 'SELL' ? 'Sell Call' : 'Sell Put'; // Heuristic
    
    setForm(prev => ({
      ...prev,
      date: tradeDate,
      type: type,
      strike: order.price, 
      premium: order.filledAmount, 
      notes: `Imported from Pionex (${order.symbol} - ${order.orderId})`
    }));

    setShowPionexModal(false);
  };

  const handleEdit = (trade: Trade) => {
    setEditingId(trade.id || null);
    setForm({
      strategyId: trade.strategyId,
      type: trade.type,
      strike: trade.strike.toString(),
      premium: trade.premium.toString(),
      btcPrice: trade.btcPrice.toString(),
      notes: trade.notes || '',
      date: trade.date
    });
    if (window.innerWidth < 1024) {
      setIsWizardOpen(true);
      setWizardStep(1);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      strategyId: strategies.length > 0 ? (strategies[0].id || 0) : 0,
      type: 'Sell Put',
      strike: '',
      premium: '',
      btcPrice: '97450',
      notes: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Sei sicuro di voler eliminare questa operazione?")) {
      try {
        await onDeleteTrade(id);
        if (editingId === id) cancelEdit();
      } catch (error) {
        console.error("Error deleting trade:", error);
        alert("Errore durante l'eliminazione. Controlla la connessione.");
      }
    }
  };

  const handleSave = async () => {
    if (!selectedStrategy) {
      alert("Impossibile salvare: Nessuna strategia selezionata.\nCrea prima una strategia dalla dashboard.");
      return;
    }
    
    setIsSubmitting(true);

    let finalBonus = 0;
    if (isBelowGuarantee) {
      finalBonus = parseFloat(potentialBonus.toFixed(2));
      setLastBonus(finalBonus);
    }
    
    const tradePayload: Trade = {
      id: editingId || undefined, 
      date: form.date,
      strategyId: Number(form.strategyId),
      type: form.type,
      strike: Number(form.strike) || 0,
      premium: premiumVal,
      btcPrice: Number(form.btcPrice) || 0,
      status: 'Open',
      isWarrantyTriggered: isBelowGuarantee,
      bonusAmount: isBelowGuarantee ? finalBonus : 0,
      notes: form.notes
    };

    try {
      if (editingId) {
        await onUpdateTrade(tradePayload);
        setEditingId(null);
      } else {
        await onAddTrade(tradePayload);
        if (isBelowGuarantee) setShowWarrantyModal(true);
      }

      if (!isBelowGuarantee || editingId) {
        cancelEdit();
        setIsWizardOpen(false);
        setWizardStep(1);
      }
    } catch (error: any) {
      console.error("Failed to save trade:", error);
      
      // Check for Schema Error (Missing Columns)
      const msgLower = (error.message || '').toLowerCase();
      if (msgLower.includes('could not find the') && msgLower.includes('column') && onTriggerSchemaError) {
        // !!! IMPORTANT !!! 
        // Suppress browser alert, trigger App modal directly
        onTriggerSchemaError(error.message);
        return; 
      }

      // Standard handling
      let userMsg = error.message || "Errore sconosciuto";
      if (error.code === '23503') {
        userMsg = "La strategia selezionata non esiste più.";
      } else if (error.code === '42P01') {
        userMsg = "Tabella 'trades' non trovata. Il database deve essere resettato.";
      } 
      
      alert(`Errore salvataggio:\n${userMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowWarrantyModal(false);
    setIsWizardOpen(false);
    setWizardStep(1);
    cancelEdit();
  };

  // --- EMPTY STATE (No Strategies) ---
  if (strategies.length === 0) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mb-6 border border-dark-700 shadow-2xl relative group">
          <div className="absolute inset-0 bg-accent-purple/20 rounded-full blur-xl group-hover:blur-2xl transition-all"></div>
          <PlusCircle size={40} className="text-accent-purple relative z-10" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Database Resettato o Vuoto</h2>
        <p className="text-slate-400 max-w-md mb-8 leading-relaxed">
          Non ci sono strategie attive nel database. Per inserire un trade, 
          devi prima creare un piano di accumulo (Strategia).
        </p>
        <button
           onClick={() => window.location.reload()}
           className="bg-accent-purple hover:bg-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-900/30 transition-all flex items-center gap-2"
        >
           <RotateCcw size={20} />
           Ricarica Applicazione
        </button>
      </div>
    );
  }

  const renderSummaryCard = () => (
    <div className={`p-4 rounded-xl border transition-all duration-300 ${
      isBelowGuarantee 
        ? 'bg-amber-500/10 border-amber-500/30' 
        : 'bg-dark-900 border-dark-700'
    }`}>
      {isBelowGuarantee ? (
         <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-500 font-bold text-sm mb-2">
               <AlertTriangle size={16} />
               ⚠️ Alert Sistema Garanzia
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
               <div className="text-slate-400">Premio inserito:</div>
               <div className="text-white text-right font-mono">{premiumPercentage.toFixed(2)}%</div>
               <div className="text-slate-400">Premio garantito:</div>
               <div className="text-white text-right font-mono">0.10%</div>
               <div className="text-slate-400">Deficit:</div>
               <div className="text-red-400 text-right font-mono">{(0.10 - premiumPercentage).toFixed(2)}%</div>
            </div>
            <div className="pt-2 mt-2 border-t border-amber-500/20 flex justify-between items-center">
               <span className="text-amber-200 text-xs">Bonus da accreditare:</span>
               <span className="text-amber-400 font-bold font-mono">+${potentialBonus.toFixed(2)}</span>
            </div>
         </div>
      ) : (
         <div className="flex justify-between items-center">
            <div>
               <div className="text-xs text-slate-400 mb-1">Rendimento Giornaliero</div>
               <div className="text-xl font-bold text-blue-400">{premiumPercentage.toFixed(2)}%</div>
            </div>
            <div className="text-right">
               <div className="flex items-center text-green-500 text-xs font-bold mb-1 justify-end">
                  <CheckCircle size={14} className="mr-1" /> Target Superato
               </div>
               <div className="text-[10px] text-slate-500">Nessun bonus richiesto</div>
            </div>
         </div>
      )}
    </div>
  );

  // --- WIZARD RENDERERS (Mobile) ---
  const renderWizardStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider">1. Seleziona Strategia</label>
        <div className="relative">
          <select 
            className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 text-white focus:border-accent-purple outline-none appearance-none transition-colors text-lg"
            value={form.strategyId || ''}
            onChange={e => setForm({...form, strategyId: Number(e.target.value)})}
          >
            {strategies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <div className="absolute right-4 top-5 pointer-events-none text-slate-500">
            <ArrowRight size={16} className="rotate-90" />
          </div>
        </div>
      </div>

      <div className="space-y-2">
         <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider">2. Tipo Operazione</label>
         <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setForm({...form, type: 'Sell Put'})}
              className={`p-4 rounded-xl text-base font-bold border transition-all flex flex-col items-center justify-center gap-2 h-32 ${
                form.type === 'Sell Put' 
                  ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-lg shadow-blue-900/20' 
                  : 'bg-dark-900 border-dark-700 text-slate-500 hover:border-dark-600'
              }`}
            >
              <span className="text-2xl">📉</span>
              Sell Put
            </button>
            <button 
              onClick={() => setForm({...form, type: 'Sell Call'})}
              className={`p-4 rounded-xl text-base font-bold border transition-all flex flex-col items-center justify-center gap-2 h-32 ${
                form.type === 'Sell Call' 
                  ? 'bg-accent-pink/20 border-accent-pink text-accent-pink shadow-lg shadow-pink-900/20' 
                  : 'bg-dark-900 border-dark-700 text-slate-500 hover:border-dark-600'
              }`}
            >
               <span className="text-2xl">📈</span>
              Sell Call
            </button>
         </div>
      </div>
    </div>
  );

  const renderWizardStep2 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div>
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Data</label>
        <input 
          type="date" 
          className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 text-white text-xl font-mono focus:border-accent-purple outline-none transition-colors"
          value={form.date}
          onChange={e => setForm({...form, date: e.target.value})}
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Prezzo Bitcoin</label>
        <div className="relative">
          <DollarSign size={18} className="absolute left-4 top-4 text-slate-500" />
          <input 
            type="number" 
            className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 pl-12 text-white text-xl font-mono focus:border-accent-purple outline-none transition-colors"
            placeholder="97450"
            value={form.btcPrice}
            onChange={e => setForm({...form, btcPrice: e.target.value})}
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Strike Price</label>
        <div className="relative">
          <DollarSign size={18} className="absolute left-4 top-4 text-slate-500" />
          <input 
            type="number" 
            autoFocus
            className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 pl-12 text-white text-xl font-mono focus:border-accent-purple outline-none transition-colors"
            placeholder="95000"
            value={form.strike}
            onChange={e => setForm({...form, strike: e.target.value})}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Premio Incassato</label>
        <div className="relative">
          <DollarSign size={18} className="absolute left-4 top-4 text-slate-500" />
          <input 
            type="number" 
            className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 pl-12 text-white text-xl font-mono focus:border-accent-purple outline-none transition-colors"
            placeholder="0.00"
            value={form.premium}
            onChange={e => setForm({...form, premium: e.target.value})}
          />
        </div>
      </div>
    </div>
  );

  const renderWizardStep3 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      {form.premium && parseFloat(form.premium) > 0 && renderSummaryCard()}
      
      <div>
         <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Note (Opzionale)</label>
         <textarea 
           className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 text-white text-base focus:border-accent-purple outline-none transition-colors resize-none h-32"
           placeholder="IV alta, delta -0.30..."
           value={form.notes}
           onChange={e => setForm({...form, notes: e.target.value})}
         />
      </div>

      <button 
        onClick={handleSave}
        disabled={isSubmitting}
        className={`w-full text-white font-bold py-4 rounded-xl flex justify-center items-center transition-all shadow-lg text-lg ${
            editingId 
              ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-900/20' 
              : 'bg-accent-purple hover:bg-purple-600 shadow-purple-900/20'
        } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
      >
        {isSubmitting ? <Loader2 className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
        {editingId ? 'Aggiorna Operazione' : 'Conferma Trade'}
      </button>
    </div>
  );

  // --- MAIN RENDER ---
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in relative">
      
      {/* Mobile: Action Button to Open Wizard */}
      <div className="lg:hidden mb-4">
        <button 
          onClick={() => { setEditingId(null); cancelEdit(); setIsWizardOpen(true); setWizardStep(1); }}
          className="w-full bg-accent-purple text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Registra Nuova Operazione
        </button>
      </div>

      {/* Desktop: Static Sidebar Form */}
      <div className="hidden lg:block lg:col-span-1 space-y-6">
        <div className={`p-6 rounded-2xl border shadow-xl sticky top-6 transition-colors duration-300 ${
           editingId ? 'bg-dark-800 border-amber-500/30' : 'bg-dark-800 border-dark-700/50'
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-lg font-bold flex items-center gap-3 ${editingId ? 'text-amber-400' : 'text-white'}`}>
              <div className={`p-2 rounded-lg ${editingId ? 'bg-amber-500/20 text-amber-500' : 'bg-accent-purple/20 text-accent-purple'}`}>
                {editingId ? <Pencil size={20} /> : <Calculator size={20} />}
              </div>
              {editingId ? 'Modifica Operazione' : 'Registra Operazione'}
            </h2>
            {editingId ? (
               <button onClick={cancelEdit} className="text-xs px-2 py-1 bg-dark-900 rounded text-slate-400 hover:text-white border border-dark-700 flex items-center gap-1">
                  <X size={12}/> Annulla
               </button>
            ) : (
               <div className="text-xs px-2 py-1 bg-dark-900 rounded text-slate-400 border border-dark-700">
                 Oggi: {new Date().toLocaleDateString()}
               </div>
            )}
          </div>

          {/* Pionex Connect / Import Button */}
          <div className="mb-6">
            {!isPionexConnected ? (
              <button 
                onClick={handleConnectPionex}
                className="w-full flex items-center justify-center gap-2 py-2 bg-dark-900 border border-dashed border-slate-600 text-slate-400 hover:text-white hover:border-accent-purple hover:bg-accent-purple/10 rounded-xl transition-all text-sm font-medium"
              >
                <Link2 size={16} /> Connetti Pionex API
              </button>
            ) : (
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setShowPionexModal(true);
                    fetchPionexHistory();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/20 rounded-xl transition-all text-sm font-medium"
                >
                  <Download size={16} /> Importa Dati
                </button>
                 <button 
                  onClick={handleDisconnectPionex}
                  className="px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-xl transition-all text-sm font-medium"
                  title="Disconnetti"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            {/* Strategy Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Strategia</label>
              <div className="relative">
                <select 
                  className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-white focus:border-accent-purple outline-none appearance-none transition-colors cursor-pointer"
                  value={form.strategyId || ''}
                  onChange={e => setForm({...form, strategyId: Number(e.target.value)})}
                >
                  {strategies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <div className="absolute right-3 top-3.5 pointer-events-none text-slate-500">
                  <ArrowRight size={14} className="rotate-90" />
                </div>
              </div>
            </div>

            {/* Option Type */}
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tipo Opzione</label>
               <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setForm({...form, type: 'Sell Put'})}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      form.type === 'Sell Put' 
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                        : 'bg-dark-900 border-dark-700 text-slate-500 hover:border-dark-600'
                    }`}
                  >
                    Sell Put
                  </button>
                  <button 
                    onClick={() => setForm({...form, type: 'Sell Call'})}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      form.type === 'Sell Call' 
                        ? 'bg-accent-pink/20 border-accent-pink text-accent-pink' 
                        : 'bg-dark-900 border-dark-700 text-slate-500 hover:border-dark-600'
                    }`}
                  >
                    Sell Call
                  </button>
               </div>
            </div>

             {/* Date & BTC Price */}
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Data</label>
                    <input 
                      type="date"
                      className="w-full bg-dark-900 border border-dark-700 rounded-xl py-2.5 px-3 text-white focus:border-accent-purple outline-none transition-colors"
                      value={form.date}
                      onChange={e => setForm({...form, date: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Prezzo BTC</label>
                    <div className="relative">
                      <DollarSign size={14} className="absolute left-3 top-3 text-slate-500" />
                      <input 
                        type="number"
                        className="w-full bg-dark-900 border border-dark-700 rounded-xl py-2.5 pl-8 pr-3 text-white focus:border-accent-purple outline-none transition-colors"
                        placeholder="97450"
                        value={form.btcPrice}
                        onChange={e => setForm({...form, btcPrice: e.target.value})}
                      />
                    </div>
                 </div>
             </div>

            {/* Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Strike Price</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-3 text-slate-500" />
                  <input 
                    type="number" 
                    className="w-full bg-dark-900 border border-dark-700 rounded-xl py-2.5 pl-8 pr-3 text-white focus:border-accent-purple outline-none transition-colors"
                    placeholder="95000"
                    value={form.strike}
                    onChange={e => setForm({...form, strike: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Premio</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-3 text-slate-500" />
                  <input 
                    type="number" 
                    className="w-full bg-dark-900 border border-dark-700 rounded-xl py-2.5 pl-8 pr-3 text-white focus:border-accent-purple outline-none transition-colors"
                    placeholder="0.00"
                    value={form.premium}
                    onChange={e => setForm({...form, premium: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Note (Opzionale)</label>
               <textarea 
                 className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-white text-sm focus:border-accent-purple outline-none transition-colors resize-none h-20"
                 placeholder="IV alta, delta -0.30..."
                 value={form.notes}
                 onChange={e => setForm({...form, notes: e.target.value})}
               />
            </div>

            {/* Real-time Calculation Card */}
            {form.premium && parseFloat(form.premium) > 0 && renderSummaryCard()}

            <button 
              onClick={handleSave}
              disabled={!form.premium || !form.strike || isSubmitting}
              className={`w-full font-bold py-3.5 rounded-xl flex justify-center items-center transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-white ${
                 editingId 
                   ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-900/20' 
                   : 'bg-accent-purple hover:bg-purple-600 shadow-purple-900/20'
              }`}
            >
               {isSubmitting ? (
                  <Loader2 className="animate-spin" size={18} />
               ) : (
                  editingId ? (
                     <><RotateCcw size={18} className="mr-2" /> Aggiorna Operazione</>
                  ) : (
                     <><Save size={18} className="mr-2" /> Salva Operazione</>
                  )
               )}
            </button>
          </div>
        </div>
      </div>

      {/* History Table Column */}
      <div className="lg:col-span-2">
        <div className="bg-dark-800 rounded-2xl border border-dark-700/50 overflow-hidden flex flex-col h-full min-h-[500px]">
          <div className="p-6 border-b border-dark-700/50 flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Storico Operazioni</h3>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-dark-700 rounded-lg text-slate-400 transition-colors">
                <Calendar size={18} />
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-dark-900/50 text-slate-500 text-xs uppercase font-semibold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Strategia</th>
                  <th className="px-6 py-4">Strike</th>
                  <th className="px-6 py-4 text-right">Premio</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4">Dettagli</th>
                  <th className="px-6 py-4 text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50 text-sm">
                {trades.length > 0 ? (
                  trades.map((trade) => (
                    <tr key={trade.id} className={`group transition-colors ${editingId === trade.id ? 'bg-amber-500/10' : 'hover:bg-dark-700/30'}`}>
                      <td className="px-6 py-4 text-slate-400 font-mono text-xs">{trade.date}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                           <span className="text-white font-medium text-xs">
                             {strategies.find(s => s.id === trade.strategyId)?.name || 'Unknown Strategy'}
                           </span>
                           <span className={`text-[10px] ${trade.type === 'Sell Put' ? 'text-blue-400' : 'text-accent-pink'}`}>{trade.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300 font-mono">${trade.strike.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-white font-bold">${trade.premium.toFixed(2)}</div>
                        {trade.isWarrantyTriggered && (
                           <div className="text-[10px] text-amber-400 flex justify-end items-center mt-0.5 font-medium">
                             +${trade.bonusAmount?.toFixed(2)} Bonus
                           </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold border ${
                          trade.status === 'Open' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          trade.status === 'Expired' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {trade.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {trade.isWarrantyTriggered ? (
                          <div className="group relative flex items-center gap-2 cursor-help w-max">
                             <div className="bg-amber-500/10 text-amber-500 p-1 rounded">
                                <Info size={14} />
                             </div>
                             <span className="text-[10px] text-slate-400 border-b border-dotted border-slate-600">
                               Garanzia
                             </span>
                             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 bg-dark-800 border border-amber-500/20 p-3 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                <div className="flex items-center gap-2 mb-1 text-amber-400 font-bold text-xs">
                                    <AlertTriangle size={12} />
                                    Trigger Garanzia 0.10%
                                </div>
                                <p className="text-[11px] text-slate-300 leading-relaxed">
                                    Il rendimento di questo trade era inferiore al target garantito dello 0.10% giornaliero.
                                </p>
                                <div className="mt-2 pt-2 border-t border-white/5 text-xs text-white font-mono">
                                   Bonus: +${trade.bonusAmount?.toFixed(2)}
                                </div>
                             </div>
                          </div>
                        ) : (
                          <span className="text-slate-700 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                         <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => handleEdit(trade)}
                              className="p-1.5 hover:bg-blue-500/20 text-slate-500 hover:text-blue-400 rounded transition-colors"
                              title="Modifica"
                            >
                               <Pencil size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(trade.id!)}
                              className="p-1.5 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition-colors"
                              title="Elimina"
                            >
                               <Trash2 size={16} />
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      Nessuna operazione registrata.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pionex Modal */}
      {showPionexModal && (
        <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-dark-800 w-full max-w-2xl rounded-2xl border border-dark-700 shadow-2xl flex flex-col max-h-[80vh]">
              <div className="p-6 border-b border-dark-700 flex justify-between items-center bg-dark-900">
                 <h3 className="text-white font-bold flex items-center gap-2">
                    <Download size={20} className="text-blue-500"/>
                    Importa Trade da Pionex
                 </h3>
                 <button onClick={() => setShowPionexModal(false)} className="text-slate-400 hover:text-white">
                   <X size={24}/>
                 </button>
              </div>
              <div className="p-6 overflow-y-auto">
                 
                 {/* PIONEX GUIDE BLOCK */}
                 <div className="mb-6 bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                    <h4 className="text-sm font-bold text-blue-300 mb-2 flex items-center gap-2">
                       <ExternalLink size={14} />
                       Come connettere Pionex (Passaggi)
                    </h4>
                    <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5">
                       <li>Vai su Pionex &gt; Account &gt; API Management.</li>
                       <li>Crea una nuova API Key e seleziona <strong>SOLO "Read-Only"</strong>.</li>
                       <li>Installa un'estensione browser come "Allow CORS" per evitare blocchi di rete.</li>
                       <li>Inserisci Key e Secret qui nell'app cliccando "Connetti Pionex API".</li>
                    </ol>
                 </div>

                 {pionexLoading ? (
                    <div className="flex flex-col items-center justify-center py-10">
                       <Loader2 size={40} className="animate-spin text-blue-500 mb-4"/>
                       <p className="text-slate-400">Recupero ordini da Pionex API...</p>
                    </div>
                 ) : (
                    <div className="space-y-3">
                       {pionexOrders.length > 0 ? (
                          pionexOrders.map((order) => (
                             <div 
                               key={order.orderId} 
                               onClick={() => handleImportOrder(order)}
                               className="p-4 bg-dark-900 border border-dark-700 rounded-xl hover:border-blue-500 hover:bg-dark-700/50 cursor-pointer transition-all flex items-center justify-between group"
                             >
                                <div>
                                   <div className="flex items-center gap-3 mb-1">
                                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${order.side === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                        {order.side}
                                      </span>
                                      <span className="text-white font-mono">{order.symbol}</span>
                                      <span className="text-slate-500 text-xs">{new Date(order.createTime).toLocaleString()}</span>
                                   </div>
                                   <div className="text-sm text-slate-400">
                                      Price: <span className="text-white font-mono">${order.price}</span> • Filled: <span className="text-white font-mono">{order.filledAmount}</span>
                                   </div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 text-blue-400 font-bold text-sm flex items-center gap-1">
                                   Importa <ArrowRight size={16} />
                                </div>
                             </div>
                          ))
                       ) : (
                          <div className="text-center py-8 text-slate-500">
                             Nessun ordine recente trovato o connessione fallita.<br/>
                             Assicurati che il proxy o l'estensione CORS siano attivi.
                          </div>
                       )}
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Mobile Wizard Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-dark-900 z-[100] flex flex-col lg:hidden animate-in slide-in-from-bottom-10">
          <div className="p-6 border-b border-dark-700 flex justify-between items-center bg-dark-800">
             <button onClick={closeModal} className="text-slate-400 hover:text-white">
               <X size={24} />
             </button>
             <div className="flex flex-col items-center">
                <h3 className="text-white font-bold">{editingId ? 'Modifica Trade' : 'Nuovo Trade'}</h3>
                <div className="flex gap-1 mt-1">
                   <div className={`h-1 w-6 rounded-full ${wizardStep >= 1 ? 'bg-accent-purple' : 'bg-dark-600'}`}></div>
                   <div className={`h-1 w-6 rounded-full ${wizardStep >= 2 ? 'bg-accent-purple' : 'bg-dark-600'}`}></div>
                   <div className={`h-1 w-6 rounded-full ${wizardStep >= 3 ? 'bg-accent-purple' : 'bg-dark-600'}`}></div>
                </div>
             </div>
             <div className="w-6"></div> {/* Spacer */}
          </div>
          
          <div className="flex-1 p-6 overflow-y-auto">
             {wizardStep === 1 && renderWizardStep1()}
             {wizardStep === 2 && renderWizardStep2()}
             {wizardStep === 3 && renderWizardStep3()}
          </div>

          <div className="p-6 border-t border-dark-700 bg-dark-800 flex justify-between gap-4">
             <button 
               onClick={() => wizardStep > 1 ? setWizardStep(s => s - 1) : closeModal()}
               className="px-6 py-3 rounded-xl border border-dark-600 text-slate-400 font-medium"
             >
               {wizardStep === 1 ? 'Annulla' : 'Indietro'}
             </button>
             
             {wizardStep < 3 && (
               <button 
                 onClick={() => setWizardStep(s => s + 1)}
                 disabled={wizardStep === 2 && (!form.strike || !form.premium)}
                 className="flex-1 bg-white text-dark-900 font-bold rounded-xl py-3 flex items-center justify-center gap-2 disabled:opacity-50"
               >
                 Avanti <ArrowRight size={18} />
               </button>
             )}
          </div>
        </div>
      )}

      {/* Warranty Bonus Modal Confirm */}
      {showWarrantyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4 animate-in fade-in duration-200">
          <div className="bg-dark-800 rounded-2xl border border-emerald-500/30 shadow-2xl max-w-md w-full overflow-hidden relative transform scale-100 animate-in zoom-in-95 duration-200">
             
             <div className="bg-emerald-500/10 p-6 border-b border-emerald-500/20 flex items-start gap-4">
                <div className="bg-emerald-500 text-white p-3 rounded-xl shrink-0 shadow-lg shadow-emerald-500/20">
                   <CheckCircle size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Garanzia Attivata</h3>
                  <p className="text-emerald-200/70 text-sm mt-1">Il sistema ha rilevato un rendimento sotto soglia.</p>
                </div>
                <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
             </div>
             
             <div className="p-6 space-y-4">
                <div className="bg-dark-900/50 p-4 rounded-xl border border-dark-700">
                   <div className="flex justify-between mb-2 text-sm">
                      <span className="text-slate-400">Deficit Rilevato</span>
                      <span className="text-red-400 font-mono">{(guaranteedRate - premiumPercentage).toFixed(2)}%</span>
                   </div>
                   <div className="flex justify-between text-sm pt-2 border-t border-dark-700">
                      <span className="text-white font-medium">Bonus Applicato</span>
                      <span className="text-emerald-400 font-bold text-lg">+${lastBonus.toFixed(2)}</span>
                   </div>
                </div>
                
                <p className="text-xs text-slate-500 text-center">
                  Questo importo verrà dedotto dalla tua prossima fattura mensile come da Termini di Servizio.
                </p>

                <button 
                  onClick={closeModal}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-emerald-900/20 transition-all"
                >
                  Conferma Accredito
                </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Journal;
