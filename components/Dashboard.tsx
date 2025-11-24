
import React, { useMemo, useState } from 'react';
import { TrendingUp, Coins, Calendar, DollarSign, MoreVertical, Activity, Wallet, Plus, ArrowRight, ShieldCheck, BarChart3, LineChart as LineChartIcon, Eye, EyeOff } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar, PolarAngleAxis, BarChart, Bar, LineChart, Line } from 'recharts';
import { MOCK_DASHBOARD, GROWTH_DATA, ALLOCATION_DATA, SAFETY_SCORE_DATA } from '../constants';
import { Strategy, Trade } from '../types';

interface DashboardProps {
  strategies: Strategy[];
  selectedStrategyId: number | null;
  onSelectStrategy: (id: number | null) => void;
  trades: Trade[];
  onCreateStrategy?: () => void;
}

// Components for this Dashboard
const Card = ({ children, className = '' }: { children?: React.ReactNode, className?: string }) => (
  <div className={`bg-dark-800 rounded-2xl border border-dark-700/50 p-6 ${className}`}>
    {children}
  </div>
);

const IconButton = () => (
  <button className="text-slate-500 hover:text-white transition-colors">
    <MoreVertical size={16} />
  </button>
);

const StatCard = ({ label, value, subvalue, sublabel, icon: Icon, colorClass }: any) => (
  <Card className="flex flex-col justify-between min-h-[140px] hover:border-dark-700 transition-colors relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 ${colorClass.bg} blur-2xl -mr-8 -mt-8 opacity-20 group-hover:opacity-30 transition-opacity`}></div>
    <div className="flex justify-between items-start z-10">
      <div className={`p-2.5 rounded-full ${colorClass.bg} ${colorClass.text}`}>
        <Icon size={20} />
      </div>
      <IconButton />
    </div>
    <div className="z-10 mt-2">
      <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">{label}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className={`text-xs mt-2 ${typeof subvalue === 'string' && subvalue.startsWith('+') ? 'text-green-400' : 'text-slate-400'}`}>
        {subvalue} <span className="text-slate-500">{sublabel}</span>
      </div>
    </div>
  </Card>
);

const EmptyState = ({ onCreate }: { onCreate: () => void }) => (
  <div className="col-span-full flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
    <div className="relative mb-8">
      <div className="absolute inset-0 bg-accent-purple/20 blur-3xl rounded-full"></div>
      <div className="relative bg-dark-800 p-6 rounded-full border border-dark-700 shadow-2xl">
        <Activity size={48} className="text-accent-purple" />
      </div>
    </div>
    <h2 className="text-3xl font-bold text-white mb-3 text-center">Il tuo portafoglio è vuoto</h2>
    <p className="text-slate-400 text-center max-w-md mb-8 text-lg">
      Il database è connesso ma non ci sono ancora dati. Inizia creando la tua prima strategia per attivare la dashboard.
    </p>
    <button 
      onClick={onCreate}
      className="group relative px-8 py-4 bg-accent-purple hover:bg-purple-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-900/30 flex items-center gap-3"
    >
      <Plus size={20} />
      Crea Prima Strategia
      <ArrowRight size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
    </button>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-4xl w-full">
       <div className="bg-dark-800/50 p-5 rounded-xl border border-dark-700/50 flex flex-col items-center text-center">
          <ShieldCheck className="text-blue-500 mb-3" size={24} />
          <h4 className="text-white font-bold mb-1">Protetto</h4>
          <p className="text-xs text-slate-400">I tuoi dati sono salvati al sicuro su Supabase Cloud.</p>
       </div>
       <div className="bg-dark-800/50 p-5 rounded-xl border border-dark-700/50 flex flex-col items-center text-center">
          <TrendingUp className="text-green-500 mb-3" size={24} />
          <h4 className="text-white font-bold mb-1">Analisi</h4>
          <p className="text-xs text-slate-400">Algoritmi di proiezione avanzati pronti all'uso.</p>
       </div>
       <div className="bg-dark-800/50 p-5 rounded-xl border border-dark-700/50 flex flex-col items-center text-center">
          <Wallet className="text-orange-500 mb-3" size={24} />
          <h4 className="text-white font-bold mb-1">Tracking</h4>
          <p className="text-xs text-slate-400">Monitora PAC e rendita passiva in tempo reale.</p>
       </div>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ strategies, selectedStrategyId, onSelectStrategy, trades, onCreateStrategy }) => {
  const [chartType, setChartType] = useState<'area' | 'bar' | 'line'>('area');
  const [showPacEffect, setShowPacEffect] = useState(true);
  
  const selectedStrategy = useMemo(() => 
    strategies.find(s => s.id === selectedStrategyId), 
  [strategies, selectedStrategyId]);

  // Dynamic Chart Generator
  const chartData = useMemo(() => {
    if (!selectedStrategy) return []; // Return empty if no strategy selected (handled by check below)

    const days = selectedStrategy.duration * 365;
    const data = [];
    let currentBalance = selectedStrategy.currentCapital; 
    let totalInvested = selectedStrategy.currentCapital;
    const dailyRate = selectedStrategy.target / 100;
    
    let pacInterval = 30;
    if (selectedStrategy.frequency === 'weekly') pacInterval = 7;
    if (selectedStrategy.frequency === 'custom' && selectedStrategy.customDays) pacInterval = selectedStrategy.customDays;

    for (let day = 1; day <= days; day++) {
      if (selectedStrategy.reinvest) {
        currentBalance = currentBalance * (1 + dailyRate);
      } else {
        currentBalance += (currentBalance * dailyRate);
      }

      if (day % pacInterval === 0 && showPacEffect) {
        currentBalance += selectedStrategy.pac;
        totalInvested += selectedStrategy.pac;
      }

      if (day % 30 === 0 || day === days) {
         data.push({
           name: `M${Math.round(day / 30)}`,
           value: Math.round(currentBalance),
           invested: Math.round(totalInvested)
         })
      }
    }
    return data;
  }, [selectedStrategy, showPacEffect]);


  // Metrics Calculation
  const metrics = useMemo(() => {
    if (selectedStrategy) {
      const strategyTrades = trades.filter(t => t.strategyId === selectedStrategy.id);
      const totalPremium = strategyTrades.reduce((acc, t) => acc + t.premium, 0);
      const avgPremium = strategyTrades.length > 0 ? totalPremium / strategyTrades.length : 0;
      const estimatedRealYield = selectedStrategy.currentCapital > 0 ? (avgPremium / selectedStrategy.currentCapital) * 100 : 0;

      return {
        totalCapital: selectedStrategy.currentCapital,
        btcAccumulated: 0, 
        avgPremium30d: estimatedRealYield.toFixed(2),
        daysToFreedom: (selectedStrategy.duration * 365).toString(),
        bonusAccumulated: 0,
        name: selectedStrategy.name
      };
    } else {
      // Global Aggregation
      return {
        totalCapital: strategies.reduce((acc, s) => acc + s.currentCapital, 0),
        btcAccumulated: 0,
        avgPremium30d: 0,
        daysToFreedom: 0,
        bonusAccumulated: 0,
        name: 'Global Portfolio'
      };
    }
  }, [selectedStrategy, strategies, trades]);

  const displayTrades = useMemo(() => {
    if (selectedStrategyId) {
      return trades.filter(t => t.strategyId === selectedStrategyId);
    }
    return trades;
  }, [selectedStrategyId, trades]);

  // SHOW EMPTY STATE IF NO STRATEGIES
  if (strategies.length === 0) {
    return <EmptyState onCreate={onCreateStrategy || (() => {})} />;
  }

  return (
    <div className="animate-fade-in space-y-6">
      
      {/* Header / Context Indicator */}
      <div className="flex items-center justify-between">
         <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
               {selectedStrategy ? (
                 <>
                   <div className={`w-3 h-3 rounded-full ${selectedStrategy.status === 'active' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                   {selectedStrategy.name}
                 </>
               ) : (
                 <>
                   <Wallet size={20} className="text-accent-purple" />
                   Overview Generale
                 </>
               )}
            </h3>
            <p className="text-sm text-slate-400">
              {selectedStrategy 
                ? `Tracking performance for ${selectedStrategy.duration} Year Plan` 
                : 'Monitoraggio complessivo del portafoglio'
              }
            </p>
         </div>
         <div className="bg-dark-800 rounded-lg p-1 border border-dark-700 inline-flex">
            <span className="px-3 py-1 text-xs font-medium text-white bg-dark-700 rounded-md shadow-sm">Daily</span>
            <span className="px-3 py-1 text-xs font-medium text-slate-500 cursor-pointer hover:text-white">Weekly</span>
         </div>
      </div>
      
      {/* Row 1: Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          label="Capitale Totale" 
          value={`€${metrics.totalCapital.toLocaleString()}`}
          subvalue={selectedStrategy ? "+0.0%" : "+0.0%"} // Real calculation requires historical data
          sublabel="vs prev month"
          icon={DollarSign}
          colorClass={{ bg: 'bg-blue-500/20', text: 'text-blue-500' }}
        />
        <StatCard 
          label="BTC Accumulato" 
          value={`${metrics.btcAccumulated}`}
          subvalue="+0.000"
          sublabel="this month"
          icon={Coins}
          colorClass={{ bg: 'bg-orange-500/20', text: 'text-orange-500' }}
        />
        <StatCard 
          label="Premio Medio 30gg" 
          value={`${metrics.avgPremium30d}%`}
          subvalue="Target: 0.10%"
          sublabel=""
          icon={Activity}
          colorClass={{ bg: 'bg-accent-purple/20', text: 'text-accent-purple' }}
        />
         <StatCard 
          label="Freedom Countdown" 
          value={`${metrics.daysToFreedom}`}
          subvalue="Days"
          sublabel="remaining"
          icon={Calendar}
          colorClass={{ bg: 'bg-emerald-500/20', text: 'text-emerald-500' }}
        />
        <StatCard 
          label="Bonus Accumulati" 
          value={`€${metrics.bonusAccumulated}`}
          subvalue="Lifetime"
          sublabel="warranty"
          icon={TrendingUp}
          colorClass={{ bg: 'bg-accent-pink/20', text: 'text-accent-pink' }}
        />
      </div>

      {/* Row 2: Main Chart & Allocation */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Main Chart */}
        <Card className="xl:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">
               Grafico Crescita Capitale
            </h3>
            
            <div className="flex items-center gap-4">
              {/* PAC Toggle - Only show if strategy selected */}
              {selectedStrategy && (
                 <button 
                   onClick={() => setShowPacEffect(!showPacEffect)}
                   className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      showPacEffect 
                         ? 'bg-accent-purple/10 text-accent-purple border-accent-purple/20' 
                         : 'bg-dark-900 text-slate-500 border-dark-700 hover:text-slate-300'
                   }`}
                 >
                   {showPacEffect ? <Eye size={14} /> : <EyeOff size={14} />}
                   {showPacEffect ? 'PAC On' : 'PAC Off'}
                 </button>
              )}

              {/* Chart Type Switcher */}
              <div className="bg-dark-900 p-1 rounded-lg border border-dark-700 flex items-center">
                  <button 
                    onClick={() => setChartType('area')}
                    className={`p-1.5 rounded-md transition-colors ${chartType === 'area' ? 'bg-dark-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Area Chart"
                  >
                    <Activity size={16} />
                  </button>
                  <button 
                    onClick={() => setChartType('bar')}
                    className={`p-1.5 rounded-md transition-colors ${chartType === 'bar' ? 'bg-dark-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Bar Chart"
                  >
                    <BarChart3 size={16} />
                  </button>
                  <button 
                    onClick={() => setChartType('line')}
                    className={`p-1.5 rounded-md transition-colors ${chartType === 'line' ? 'bg-dark-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Line Chart"
                  >
                    <LineChartIcon size={16} />
                  </button>
              </div>

              <div className="flex items-center gap-2">
                  {selectedStrategy && (
                    <div className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">
                      Compounding: {selectedStrategy.reinvest ? 'ON' : 'OFF'}
                    </div>
                  )}
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={chartData.length > 0 ? chartData : GROWTH_DATA}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                       <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2532" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#151A25', borderColor: '#334155', borderRadius: '12px', color: '#f1f5f9' }}
                    itemStyle={{ color: '#A855F7' }}
                    formatter={(value: number, name: string) => [`€${value.toLocaleString()}`, name === 'value' ? 'Valore Proiettato' : 'Capitale Investito']}
                  />
                  <Area type="monotone" dataKey="value" stroke="#A855F7" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" name="value" />
                  {selectedStrategy && (
                    <Area type="monotone" dataKey="invested" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorInvested)" name="invested" />
                  )}
                </AreaChart>
              ) : chartType === 'bar' ? (
                <BarChart data={chartData.length > 0 ? chartData : GROWTH_DATA}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#1E2532" vertical={false} />
                   <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                   <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                   <Tooltip 
                     cursor={{fill: '#1E2532'}}
                     contentStyle={{ backgroundColor: '#151A25', borderColor: '#334155', borderRadius: '12px', color: '#f1f5f9' }}
                     formatter={(value: number, name: string) => [`€${value.toLocaleString()}`, name === 'value' ? 'Valore Proiettato' : 'Capitale Investito']}
                   />
                   <Bar dataKey="value" fill="#A855F7" radius={[4, 4, 0, 0]} name="value" />
                   {selectedStrategy && <Bar dataKey="invested" fill="#3B82F6" radius={[4, 4, 0, 0]} name="invested" />}
                </BarChart>
              ) : (
                <LineChart data={chartData.length > 0 ? chartData : GROWTH_DATA}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#1E2532" vertical={false} />
                   <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                   <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `€${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#151A25', borderColor: '#334155', borderRadius: '12px', color: '#f1f5f9' }}
                     formatter={(value: number, name: string) => [`€${value.toLocaleString()}`, name === 'value' ? 'Valore Proiettato' : 'Capitale Investito']}
                   />
                   <Line type="monotone" dataKey="value" stroke="#A855F7" strokeWidth={3} dot={false} name="value" />
                   {selectedStrategy && <Line type="monotone" dataKey="invested" stroke="#3B82F6" strokeWidth={2} dot={false} name="invested" />}
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Allocation Donut */}
        <Card className="flex flex-col">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-lg font-semibold text-white">Allocation</h3>
             <IconButton />
          </div>
          
          <div className="flex-1 flex items-center justify-center relative">
             <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={ALLOCATION_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {ALLOCATION_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={[ '#3B82F6', '#A855F7', '#EC4899'][index % 3]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#151A25', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-slate-400 text-xs">Total</div>
                  <div className="text-white font-bold text-lg">100%</div>
                </div>
             </div>
          </div>

          <div className="space-y-3 mt-2">
            {ALLOCATION_DATA.map((item, idx) => (
               <div key={idx} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                     <div className={`w-3 h-3 rounded-full ${['bg-blue-500', 'bg-accent-purple', 'bg-accent-pink'][idx]}`}></div>
                     <span className="text-slate-400">{item.name}</span>
                  </div>
                  <span className="text-white font-medium">{item.value}%</span>
               </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3: Recent Trades & Active Strategies */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
         
         {/* Recent Trades Table */}
         <Card className="xl:col-span-2 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-lg font-semibold text-white">
                 {selectedStrategy ? `Trades: ${selectedStrategy.name}` : 'Operazioni Recenti'}
               </h3>
               <div className="text-xs text-slate-400 bg-dark-900 px-3 py-1.5 rounded-lg border border-dark-700">Ultimi 30 gg</div>
            </div>
            
            <div className="overflow-x-auto">
               <table className="w-full text-sm">
                  <thead className="text-slate-500 font-medium text-xs uppercase border-b border-dark-700/50">
                     <tr>
                        <th className="pb-3 text-left pl-2">Data</th>
                        <th className="pb-3 text-left">Strategia</th>
                        <th className="pb-3 text-left">Tipo</th>
                        <th className="pb-3 text-left">Strike</th>
                        <th className="pb-3 text-right pr-2">Premio</th>
                     </tr>
                  </thead>
                  <tbody className="text-slate-300">
                     {displayTrades.length > 0 ? displayTrades.slice(0, 5).map((trade) => (
                        <tr key={trade.id} className="group hover:bg-dark-700/30 transition-colors border-b border-dark-700/30 last:border-0">
                           <td className="py-4 pl-2 flex items-center gap-3">
                              <div className="bg-dark-900 p-2 rounded-lg text-slate-400 group-hover:text-white transition-colors">
                                 <Calendar size={14} />
                              </div>
                              {trade.date}
                           </td>
                           <td className="py-4">
                              <span className="text-white font-medium">
                                 {strategies.find(s => s.id === trade.strategyId)?.name.split(' ')[0] || 'Unknown'}
                              </span>
                           </td>
                           <td className="py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                 trade.type === 'Sell Put' ? 'bg-blue-500/10 text-blue-400' : 'bg-accent-pink/10 text-accent-pink'
                              }`}>
                                 {trade.type}
                              </span>
                           </td>
                           <td className="py-4 font-mono text-slate-400">${trade.strike.toLocaleString()}</td>
                           <td className="py-4 text-right font-bold text-white pr-2">+${trade.premium.toFixed(2)}</td>
                        </tr>
                     )) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">Nessuna operazione registrata.</td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </Card>

         {/* Active Strategies List */}
         {!selectedStrategy ? (
            <Card>
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-white">Strategie Attive</h3>
                  <IconButton />
               </div>

               <div className="space-y-4">
                  {strategies.map((strategy) => (
                     <div 
                       key={strategy.id} 
                       onClick={() => onSelectStrategy(strategy.id)}
                       className="flex items-center justify-between p-3 rounded-xl bg-dark-900 border border-dark-700 hover:border-accent-purple/50 hover:bg-dark-800 transition-all group cursor-pointer"
                     >
                        <div className="flex items-center gap-3">
                           <div className={`p-3 rounded-lg ${strategy.id === 1 ? 'bg-blue-500/20 text-blue-500' : 'bg-accent-purple/20 text-accent-purple'}`}>
                              {strategy.id === 1 ? <TrendingUp size={18} /> : <Activity size={18} />}
                           </div>
                           <div>
                              <div className="text-sm font-bold text-white group-hover:text-accent-purple transition-colors">{strategy.name}</div>
                              <div className="text-xs text-slate-500">{strategy.duration} Anni • {strategy.frequency} PAC</div>
                           </div>
                        </div>
                        <div className="relative w-10 h-10 flex items-center justify-center">
                           <svg className="w-full h-full transform -rotate-90">
                              <circle cx="20" cy="20" r="16" stroke="#1E2532" strokeWidth="3" fill="none" />
                              <circle cx="20" cy="20" r="16" stroke={strategy.id === 1 ? '#3B82F6' : '#A855F7'} strokeWidth="3" fill="none" strokeDasharray="100" strokeDashoffset={100 - (strategy.performance * 2)} strokeLinecap="round" />
                           </svg>
                           <div className="absolute text-[10px] font-bold text-white">{strategy.performance}%</div>
                        </div>
                     </div>
                  ))}
                  
                  <button 
                    onClick={onCreateStrategy}
                    className="w-full py-3 mt-2 rounded-xl border border-dashed border-dark-700 text-slate-500 hover:text-white hover:border-dark-600 hover:bg-dark-800 transition-all flex items-center justify-center text-sm font-medium"
                  >
                     + Crea Nuova Strategia
                  </button>
               </div>
            </Card>
         ) : (
            <Card>
               <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-white">Dettagli Strategia</h3>
                  <div className="text-xs px-2 py-1 bg-green-500/10 text-green-500 rounded border border-green-500/20 uppercase font-bold">Active</div>
               </div>
               <div className="space-y-4 text-sm">
                  <div className="flex justify-between border-b border-dark-700/50 pb-3">
                     <span className="text-slate-400">Inizio</span>
                     <span className="text-white">{selectedStrategy.createdAt}</span>
                  </div>
                  <div className="flex justify-between border-b border-dark-700/50 pb-3">
                     <span className="text-slate-400">Target Giornaliero</span>
                     <span className="text-accent-purple font-bold">{selectedStrategy.target}% Daily</span>
                  </div>
                   <div className="flex justify-between border-b border-dark-700/50 pb-3">
                     <span className="text-slate-400">PAC</span>
                     <span className="text-white capitalize">€{selectedStrategy.pac} / {selectedStrategy.frequency}</span>
                  </div>
                  <div className="flex justify-between pt-1">
                     <span className="text-slate-400">Reinvestimento</span>
                     <span className={selectedStrategy.reinvest ? "text-green-400" : "text-slate-400"}>{selectedStrategy.reinvest ? 'Auto-Compound' : 'Manuale'}</span>
                  </div>
               </div>
               <button 
                 onClick={() => onSelectStrategy(null)}
                 className="w-full mt-6 py-3 bg-dark-700 hover:bg-dark-600 text-white rounded-xl transition-colors text-sm font-medium"
               >
                 Torna alla Panoramica
               </button>
            </Card>
         )}

      </div>
      
      {/* Dashboard Footer for Version Verification */}
      <div className="text-center text-slate-600 text-xs py-4 mt-4 border-t border-dark-800">
        FinanzaCreativa Platform • <span className="text-accent-purple font-bold">v1.7 Stable</span> • 2024
      </div>
    </div>
  );
};

export default Dashboard;
