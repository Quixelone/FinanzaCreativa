import React from 'react';
import { ShieldCheck, Info, TrendingUp } from 'lucide-react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from 'recharts';

const WARRANTY_DATA = [
  { day: '1', premium: 0.12, guarantee: 0.10 },
  { day: '2', premium: 0.11, guarantee: 0.10 },
  { day: '3', premium: 0.13, guarantee: 0.10 },
  { day: '4', premium: 0.09, guarantee: 0.10, bonus: 0.01 }, // Bonus trigger
  { day: '5', premium: 0.10, guarantee: 0.10 },
  { day: '6', premium: 0.14, guarantee: 0.10 },
  { day: '7', premium: 0.08, guarantee: 0.10, bonus: 0.02 }, // Bonus trigger
  { day: '8', premium: 0.11, guarantee: 0.10 },
];

const Warranty: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-blue-900/40 to-slate-900 p-6 rounded-xl border border-blue-500/20 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 p-3 rounded-full shadow-lg shadow-blue-500/30">
            <ShieldCheck size={32} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">0.10% Daily Guarantee</h2>
            <p className="text-blue-200 max-w-lg mt-1 text-sm">
              Our proprietary fund ensures you never earn less than 0.10% daily on your collateral. 
              If market premiums drop, we top up the difference automatically.
            </p>
          </div>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 text-right min-w-[200px]">
          <div className="text-slate-400 text-xs uppercase">Total Bonus Paid</div>
          <div className="text-3xl font-bold text-green-400">€47.30</div>
          <div className="text-xs text-slate-500 mt-1">Lifetime value</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-6">Performance vs Guarantee (7 Days)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={WARRANTY_DATA}>
                <CartesianGrid stroke="#334155" vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} domain={[0, 0.20]} tickFormatter={(val) => `${val}%`} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
                   formatter={(value: number, name: string) => [
                     `${value}%`, 
                     name === 'premium' ? 'Actual Premium' : 'Guarantee Line'
                   ]}
                />
                <ReferenceLine y={0.10} stroke="#3b82f6" strokeDasharray="5 5" label={{ value: 'Min Target', fill: '#60a5fa', fontSize: 10, position: 'right' }} />
                
                {/* Bars for actual premium */}
                <Bar dataKey="premium" barSize={20} fill="#94a3b8" radius={[4, 4, 0, 0]} >
                  {
                    WARRANTY_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.premium < 0.10 ? '#f59e0b' : '#10b981'} />
                    ))
                  }
                </Bar>
                {/* Line for visual trend */}
                <Line type="monotone" dataKey="premium" stroke="#cbd5e1" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} opacity={0.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs text-slate-400">
             <div className="flex items-center"><span className="w-3 h-3 bg-emerald-500 rounded-sm mr-2"></span> Above Target</div>
             <div className="flex items-center"><span className="w-3 h-3 bg-amber-500 rounded-sm mr-2"></span> Below Target (Bonus Triggered)</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
            <h4 className="text-white font-bold mb-4 flex items-center">
              <Info size={16} className="mr-2 text-blue-400"/> Recent Top-ups
            </h4>
            <div className="space-y-3">
              {[
                { date: '19 Nov', deficit: '0.02%', amount: '€1.70' },
                { date: '15 Nov', deficit: '0.01%', amount: '€0.85' },
                { date: '08 Nov', deficit: '0.03%', amount: '€2.55' },
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm p-2 hover:bg-slate-750 rounded transition-colors">
                  <span className="text-slate-400">{item.date}</span>
                  <span className="text-red-300 text-xs bg-red-500/10 px-2 py-1 rounded">-{item.deficit}</span>
                  <span className="text-green-400 font-medium">+{item.amount}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 text-sm text-slate-400 hover:text-white border border-slate-600 rounded-lg hover:border-slate-500 transition-colors">
              View Full History
            </button>
          </div>

           <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 relative overflow-hidden">
             <div className="absolute -right-4 -top-4 bg-blue-500/10 w-24 h-24 rounded-full blur-2xl"></div>
             <h4 className="text-white font-bold mb-2">Pro Tip</h4>
             <p className="text-slate-400 text-sm mb-3">Using the "Aggressive" strategy often yields higher premiums but relies on the warranty less often.</p>
             <div className="flex items-center text-blue-400 text-xs font-bold cursor-pointer hover:underline">
               <TrendingUp size={14} className="mr-1" /> Check Strategy Specs
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Warranty;