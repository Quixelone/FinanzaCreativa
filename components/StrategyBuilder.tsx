
import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronLeft, Check, AlertCircle, TrendingUp, Calendar, DollarSign, Settings, Flag, Eye, EyeOff, BarChart4, Activity, RefreshCw, Wifi } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Strategy } from '../types';
import { pionex } from '../services/pionex';

interface StrategyBuilderProps {
  onSave: (strategy: Strategy) => void;
}

const StrategyBuilder: React.FC<StrategyBuilderProps> = ({ onSave }) => {
  const [step, setStep] = useState(1);
  
  // Chart Customization State
  const [showPacEffect, setShowPacEffect] = useState(true);
  const [chartGranularity, setChartGranularity] = useState<'monthly' | 'yearly'>('monthly');
  const [fetchingPrice, setFetchingPrice] = useState(false);
  const [liveBtcPrice, setLiveBtcPrice] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    duration: 5, // Years
    capital: 5000,
    pac: 500,
    pacFrequency: 'monthly' as 'weekly' | 'bi-weekly' | 'monthly' | 'custom',
    pacCustomDays: 15,
    reinvest: true,
    target: 0.15 // Daily %
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const fetchLiveBtcPrice = async () => {
    setFetchingPrice(true);
    setLiveBtcPrice(null);
    try {
      // Use Pionex Service
      const ticker = await pionex.getTicker('BTC_USDT');
      setLiveBtcPrice(ticker.price);
    } catch (e) {
      console.error(e);
      setLiveBtcPrice("Err connection");
    } finally {
      setFetchingPrice(false);
    }
  };

  // Calculation Engine for Projections
  const projectionData = useMemo(() => {
    const days = formData.duration * 365;
    const data = [];
    let currentBalance = formData.capital;
    let totalInvested = formData.capital;
    const dailyRate = formData.target / 100;
    
    let pacInterval = 30;
    if (formData.pacFrequency === 'weekly') pacInterval = 7;
    if (formData.pacFrequency === 'bi-weekly') pacInterval = 14;
    if (formData.pacFrequency === 'custom') pacInterval = formData.pacCustomDays;

    // Determine data push interval based on granularity
    const pushInterval = chartGranularity === 'monthly' ? 30 : 365;

    for (let day = 1; day <= days; day++) {
      // Apply Daily Interest (Compounding)
      if (formData.reinvest) {
        currentBalance = currentBalance * (1 + dailyRate);
      } else {
        currentBalance += (currentBalance * dailyRate); 
      }

      // Apply PAC (Only if enabled in simulation)
      if (showPacEffect && day % pacInterval === 0) {
        currentBalance += formData.pac;
        totalInvested += formData.pac;
      }

      // Push data points based on granularity selection
      if (day % pushInterval === 0 || day === days) {
         data.push({
           label: chartGranularity === 'monthly' ? `M${Math.round(day / 30)}` : `Y${(day / 365).toFixed(0)}`,
           month: Math.round(day / 30),
           year: (day / 365).toFixed(1),
           balance: Math.round(currentBalance),
           invested: Math.round(totalInvested),
           profit: Math.round(currentBalance - totalInvested)
         })
      }
    }
    return data;
  }, [formData, showPacEffect, chartGranularity]);

  const finalStats = projectionData[projectionData.length - 1] || { balance: 0, invested: 0, profit: 0 };
  const roi = finalStats.invested > 0 ? ((finalStats.profit / finalStats.invested) * 100).toFixed(2) : '0';

  const handleLaunch = () => {
    const newStrategy: Strategy = {
      id: Date.now(),
      name: formData.name || `Strategy ${new Date().toLocaleDateString()}`,
      duration: formData.duration,
      pac: formData.pac,
      frequency: formData.pacFrequency,
      customDays: formData.pacCustomDays,
      currentCapital: formData.capital,
      performance: 0,
      status: 'active',
      target: formData.target,
      reinvest: formData.reinvest,
      createdAt: new Date().toISOString().split('T')[0]
    };
    onSave(newStrategy);
  };

  const renderProgressBar = () => (
    <div className="flex items-center mb-8 max-w-2xl mx-auto">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 border-2 ${
            step >= i 
              ? 'bg-accent-purple border-accent-purple text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
              : 'bg-dark-800 border-dark-700 text-slate-500'
          }`}>
            {step > i ? <Check size={18} /> : i}
          </div>
          {i < 3 && (
            <div className={`flex-1 h-0.5 mx-4 ${step > i ? 'bg-accent-purple' : 'bg-dark-700'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Strategy Architect</h1>
        <p className="text-slate-400">Design your financial future with precision.</p>
      </div>
      
      {renderProgressBar()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
        
        {/* LEFT COLUMN: Inputs & Controls */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Step 1: Capital & Frequency */}
          <div className={`bg-dark-800 border border-dark-700 rounded-2xl p-6 transition-all duration-500 ${step === 1 ? 'ring-2 ring-accent-purple ring-offset-2 ring-offset-dark-900 shadow-lg' : 'opacity-60 grayscale'}`}>
            <div className="flex items-center gap-3 mb-4 text-white">
              <div className="p-2 bg-blue-500/20 rounded-lg text-blue-500"><DollarSign size={20} /></div>
              <h2 className="font-bold">Capital Structure</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Strategy Name</label>
                <input 
                  type="text" 
                  disabled={step !== 1}
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="My Retirement Plan"
                  className="w-full mt-2 bg-dark-900 border border-dark-600 rounded-xl py-2.5 px-4 text-white focus:border-accent-purple outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Capital</label>
                <div className="mt-2 relative">
                  <span className="absolute left-3 top-3 text-slate-500"><DollarSign size={14}/></span>
                  <input 
                    type="number" 
                    disabled={step !== 1}
                    value={formData.capital}
                    onChange={(e) => setFormData({...formData, capital: parseInt(e.target.value) || 0})}
                    className="w-full bg-dark-900 border border-dark-600 rounded-xl py-2.5 pl-8 pr-4 text-white focus:border-accent-purple outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">PAC Amount</label>
                    <div className="mt-2 relative">
                      <span className="absolute left-3 top-3 text-slate-500"><DollarSign size={14}/></span>
                      <input 
                        type="number" 
                        disabled={step !== 1}
                        value={formData.pac}
                        onChange={(e) => setFormData({...formData, pac: parseInt(e.target.value) || 0})}
                        className="w-full bg-dark-900 border border-dark-600 rounded-xl py-2.5 pl-8 pr-4 text-white focus:border-accent-purple outline-none transition-colors"
                      />
                    </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Frequency</label>
                    <select 
                      disabled={step !== 1}
                      value={formData.pacFrequency}
                      onChange={(e) => setFormData({...formData, pacFrequency: e.target.value as any})}
                      className="mt-2 w-full bg-dark-900 border border-dark-600 rounded-xl py-2.5 px-3 text-white focus:border-accent-purple outline-none appearance-none"
                    >
                      <option value="weekly">Weekly (7d)</option>
                      <option value="bi-weekly">Bi-Weekly (14d)</option>
                      <option value="monthly">Monthly (30d)</option>
                      <option value="custom">Custom ({formData.pacCustomDays} days)</option>
                    </select>
                 </div>
              </div>

              {formData.pacFrequency === 'custom' && (
                <div className="animate-fade-in bg-dark-900/50 p-4 rounded-xl border border-dark-600 mt-2">
                   <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-accent-purple uppercase tracking-wider">
                        Custom Interval
                      </label>
                      <span className="text-white font-bold bg-dark-800 px-2 py-1 rounded border border-dark-700 text-xs">
                        {formData.pacCustomDays} days
                      </span>
                   </div>
                   <input 
                      type="range" 
                      min="1" 
                      max="90"
                      disabled={step !== 1} 
                      value={formData.pacCustomDays}
                      onChange={(e) => setFormData({...formData, pacCustomDays: parseInt(e.target.value)})}
                      className="w-full h-1 bg-dark-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>1d</span>
                      <span>90d</span>
                    </div>
                </div>
              )}
              
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between mb-2">
                  Duration
                  <span className="text-white">{formData.duration} Years</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="30" 
                  disabled={step !== 1}
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                  className="w-full h-1 bg-dark-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Targets */}
          <div className={`bg-dark-800 border border-dark-700 rounded-2xl p-6 transition-all duration-500 ${step === 2 ? 'ring-2 ring-accent-purple ring-offset-2 ring-offset-dark-900 shadow-lg' : step > 2 ? 'opacity-60 grayscale' : 'opacity-50 grayscale'}`}>
             <div className="flex items-center gap-3 mb-4 text-white justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent-purple/20 rounded-lg text-accent-purple"><TrendingUp size={20} /></div>
                  <h2 className="font-bold">Growth Targets</h2>
                </div>
                {step === 2 && (
                  <button 
                    onClick={fetchLiveBtcPrice}
                    disabled={fetchingPrice}
                    className="text-xs bg-dark-900 hover:bg-dark-700 border border-dark-600 px-3 py-1.5 rounded-lg flex items-center gap-2 text-slate-300 transition-colors"
                  >
                    {fetchingPrice ? <RefreshCw className="animate-spin" size={12} /> : <Wifi size={12} />}
                    {liveBtcPrice ? `$${parseFloat(liveBtcPrice).toLocaleString()}` : "Get BTC Price"}
                  </button>
                )}
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-3">
                   <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Daily Premium Target</label>
                   <div className="text-2xl font-bold text-accent-purple">{formData.target.toFixed(2)}%</div>
                </div>
                
                <input 
                  type="range" 
                  min="0" 
                  max="10" 
                  step="0.01"
                  disabled={step !== 2}
                  value={formData.target}
                  onChange={(e) => setFormData({...formData,target: parseFloat(e.target.value)})}
                  className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer accent-accent-purple"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono">
                   <span>0%</span>
                   <span>2.5%</span>
                   <span>5.0%</span>
                   <span>7.5%</span>
                   <span>10%</span>
                </div>
              </div>

              <div className="bg-dark-900 p-4 rounded-xl border border-dark-600 flex items-center justify-between">
                 <div>
                    <div className="text-sm font-medium text-white">Compound Mode</div>
                    <div className="text-xs text-slate-500">Reinvest all premiums automatically</div>
                 </div>
                 <button 
                  disabled={step !== 2}
                  onClick={() => setFormData({...formData, reinvest: !formData.reinvest})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.reinvest ? 'bg-accent-purple' : 'bg-dark-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${formData.reinvest ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {liveBtcPrice && !isNaN(parseFloat(liveBtcPrice)) && (
                <div className="text-xs text-slate-400 bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg">
                   At Current BTC (${parseFloat(liveBtcPrice).toLocaleString()}), a {formData.target}% daily target requires collecting 
                   <span className="text-white font-bold ml-1">${(formData.capital * (formData.target/100)).toFixed(2)}</span> in premiums daily.
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Confirmation */}
          {step === 3 && (
             <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6 animate-in fade-in slide-in-from-bottom-4 ring-2 ring-green-500 ring-offset-2 ring-offset-dark-900 shadow-lg">
                <div className="flex items-center gap-3 mb-4 text-white">
                  <div className="p-2 bg-green-500/20 rounded-lg text-green-500"><Flag size={20} /></div>
                  <h2 className="font-bold">Ready to Launch?</h2>
                </div>
                <div className="space-y-3 mb-6 text-sm">
                   <div className="flex justify-between text-slate-400">
                      <span>Strategy Name</span>
                      <span className="text-white font-medium text-right">{formData.name || 'Untitled'}</span>
                   </div>
                   <div className="flex justify-between text-slate-400">
                      <span>Capital Structure</span>
                      <span className="text-white font-medium text-right">€{formData.capital} + €{formData.pac}/{formData.pacFrequency === 'custom' ? `${formData.pacCustomDays}d` : formData.pacFrequency}</span>
                   </div>
                   <div className="flex justify-between text-slate-400">
                      <span>Projected Yield</span>
                      <span className="text-accent-purple font-bold text-right">{roi}% ROI</span>
                   </div>
                </div>
                <div className="text-xs text-slate-500 bg-dark-900 p-3 rounded-lg border border-dark-700 mb-2">
                   By clicking confirm, this strategy will be saved to your portfolio and tracking will begin immediately.
                </div>
             </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-3 pt-4">
             {step > 1 && (
               <button 
                onClick={prevStep}
                className="px-6 py-3 rounded-xl bg-dark-800 text-white font-medium border border-dark-600 hover:bg-dark-700 transition-all flex items-center gap-2"
               >
                 <ChevronLeft size={18} /> Back
               </button>
             )}
             <button 
              onClick={step === 3 ? handleLaunch : nextStep}
              className={`flex-1 px-6 py-3 rounded-xl text-white font-bold shadow-lg transition-all flex justify-center items-center gap-2 ${
                step === 3 
                  ? 'bg-green-600 hover:bg-green-500 shadow-green-900/30' 
                  : 'bg-accent-purple hover:bg-purple-600 shadow-purple-900/30'
              }`}
            >
              {step === 3 ? 'Confirm & Launch' : 'Next Step'} 
              {step === 3 ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          </div>

        </div>

        {/* RIGHT COLUMN: Live Chart Visualization */}
        <div className="lg:col-span-8">
          <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6 h-full flex flex-col">
             
             {/* Header & Controls */}
             <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4">
                <div>
                   <h3 className="text-lg font-bold text-white">Wealth Projection</h3>
                   <p className="text-xs text-slate-400">Real-time compound interest simulation</p>
                </div>
                
                <div className="flex items-center gap-3 bg-dark-900 p-1.5 rounded-lg border border-dark-700">
                   {/* Include PAC Switch */}
                   <button 
                     onClick={() => setShowPacEffect(!showPacEffect)}
                     className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                        showPacEffect 
                           ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                           : 'text-slate-500 hover:text-slate-300'
                     }`}
                     title={showPacEffect ? "Excluding PAC from chart" : "Including PAC in chart"}
                   >
                     {showPacEffect ? <Eye size={14} /> : <EyeOff size={14} />}
                     {showPacEffect ? 'PAC Included' : 'PAC Hidden'}
                   </button>

                   <div className="w-px h-4 bg-dark-700"></div>

                   {/* Frequency Switch */}
                   <div className="flex items-center">
                      <button 
                        onClick={() => setChartGranularity('monthly')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                           chartGranularity === 'monthly' 
                              ? 'bg-dark-700 text-white shadow-sm' 
                              : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Monthly
                      </button>
                      <button 
                        onClick={() => setChartGranularity('yearly')}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                           chartGranularity === 'yearly' 
                              ? 'bg-dark-700 text-white shadow-sm' 
                              : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        Yearly
                      </button>
                   </div>
                </div>
             </div>

             {/* Stats Summary Row */}
             <div className="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-dark-700/50">
                <div className="text-center xl:text-left">
                   <div className="text-xs text-slate-400 uppercase mb-1">Total Invested</div>
                   <div className="text-lg font-bold text-slate-200">€{finalStats.invested.toLocaleString()}</div>
                </div>
                <div className="text-center xl:text-left">
                   <div className="text-xs text-slate-400 uppercase mb-1">Future Value</div>
                   <div className="text-2xl font-bold text-accent-purple">€{finalStats.balance.toLocaleString()}</div>
                </div>
                <div className="text-center xl:text-left">
                   <div className="text-xs text-slate-400 uppercase mb-1">Net Profit</div>
                   <div className="text-lg font-bold text-green-400">+€{finalStats.profit.toLocaleString()}</div>
                </div>
             </div>

             {/* CHART */}
             <div className="flex-1 min-h-[400px] w-full bg-dark-900/50 rounded-xl border border-dark-700/50 p-4 relative">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={projectionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E2532" vertical={false} />
                    <XAxis 
                      dataKey="label" 
                      stroke="#64748b" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false}
                      minTickGap={chartGranularity === 'monthly' ? 30 : 0}
                    />
                    <YAxis 
                      stroke="#64748b" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `€${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#151A25', borderColor: '#334155', borderRadius: '12px', color: '#f1f5f9' }}
                      labelFormatter={(label) => chartGranularity === 'monthly' ? `Month ${label}` : `Year ${label}`}
                      formatter={(value: number, name: string) => [`€${value.toLocaleString()}`, name === 'balance' ? 'Compound Value' : 'Principal Invested']}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Area 
                      type="monotone" 
                      dataKey="invested" 
                      stackId="2" 
                      stroke="#3B82F6" 
                      fill="url(#colorInvested)" 
                      name="Invested Capital"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="balance" 
                      stackId="1" 
                      stroke="#A855F7" 
                      strokeWidth={3}
                      fill="url(#colorBalance)" 
                      name="Future Value"
                    />
                 </AreaChart>
               </ResponsiveContainer>

               {/* ROI Badge Overlay */}
               <div className="absolute top-6 left-6 bg-dark-800/90 backdrop-blur border border-dark-600 p-3 rounded-xl shadow-xl hidden sm:block">
                  <div className="flex items-center text-xs text-slate-400 mb-1">
                    <TrendingUp size={14} className="mr-1 text-green-400" /> Total ROI
                  </div>
                  <div className="text-xl font-bold text-white">
                    {roi}%
                  </div>
               </div>
             </div>
             
             <div className="mt-4 bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg flex gap-3">
                <AlertCircle className="text-blue-400 shrink-0" size={20} />
                <p className="text-xs text-blue-200">
                  <span className="font-bold">Note:</span> This projection assumes a constant {formData.target}% daily return compounded {formData.reinvest ? 'daily' : 'never'}. 
                  Real market conditions will vary. The chart shows {showPacEffect ? 'capital + recurring deposits' : 'only initial capital growth'}.
                </p>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StrategyBuilder;
