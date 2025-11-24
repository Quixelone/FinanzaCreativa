import React from 'react';
import { ArrowUpRight, Clock, Zap, MoreHorizontal, Send, Check } from 'lucide-react';

const TelegramBot: React.FC = () => {
  return (
    <div className="max-w-md mx-auto bg-[#0e1621] h-[600px] rounded-xl border border-slate-700 overflow-hidden flex flex-col shadow-2xl">
      {/* Header */}
      <div className="bg-[#17212b] p-4 flex items-center justify-between border-b border-[#0e1621]">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
             🤖
          </div>
          <div className="ml-3">
            <h3 className="text-white font-bold text-sm">FinanzaCreativa Bot</h3>
            <p className="text-blue-400 text-xs">bot</p>
          </div>
        </div>
        <MoreHorizontal className="text-slate-400" />
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-repeat bg-[url('https://i.pinimg.com/originals/97/63/cf/9763cf31b29ce9752795c2dd66062f44.png')] bg-opacity-5">
        
        {/* Date divider */}
        <div className="flex justify-center">
          <span className="bg-[#17212b]/80 text-slate-400 text-xs px-3 py-1 rounded-full backdrop-blur-sm">Today</span>
        </div>

        {/* Message */}
        <div className="flex items-end">
          <div className="bg-[#182533] rounded-tl-2xl rounded-tr-2xl rounded-br-2xl p-4 max-w-[90%] border border-slate-800 shadow-md">
            
            <div className="flex items-center text-blue-400 mb-2 text-sm font-bold tracking-wider">
              <Zap size={14} className="mr-1 fill-current" /> SIGNAL: SELL PUT
            </div>
            
            <h4 className="text-white font-bold text-lg mb-1">FinanzaCreativa Strategy</h4>
            <p className="text-slate-400 text-xs mb-3">Conservative Growth 2024</p>
            
            <div className="space-y-2 mb-4">
               <div className="bg-[#0e1621] p-2 rounded text-sm flex justify-between">
                 <span className="text-slate-400">Market Price</span>
                 <span className="text-white font-mono">$97,450</span>
               </div>
               <div className="bg-[#0e1621] p-2 rounded text-sm flex justify-between border-l-2 border-green-500">
                 <span className="text-slate-400">Strike Target</span>
                 <span className="text-green-400 font-bold font-mono">$95,000</span>
               </div>
               <div className="bg-[#0e1621] p-2 rounded text-sm flex justify-between">
                 <span className="text-slate-400">Premium</span>
                 <span className="text-white font-mono">$10.20 (0.12%)</span>
               </div>
               <div className="bg-[#0e1621] p-2 rounded text-sm flex justify-between">
                 <span className="text-slate-400">Expiry</span>
                 <span className="text-white font-mono">24h</span>
               </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed mb-3">
              <span className="text-yellow-500 font-bold">Analysis:</span> IV is elevated (48%). Strike is 2.5% OTM. Safe delta entry zone. Yield exceeds 0.10% guarantee threshold.
            </p>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button className="bg-[#2b5278] hover:bg-[#346291] text-white text-xs py-2 rounded font-medium transition-colors">
                ✅ Execute
              </button>
              <button className="bg-[#17212b] hover:bg-[#232e3c] text-slate-300 text-xs py-2 rounded font-medium border border-slate-700 transition-colors">
                Skip
              </button>
            </div>

            <div className="text-right mt-1">
              <span className="text-[10px] text-slate-500 flex justify-end items-center">
                14:02 <Check size={12} className="ml-1"/>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-[#17212b] p-3 flex items-center border-t border-[#0e1621]">
        <input 
          type="text" 
          placeholder="Write a message..." 
          className="flex-1 bg-[#0e1621] text-white text-sm rounded-full px-4 py-2 outline-none border border-slate-800 focus:border-blue-500/50"
        />
        <button className="ml-3 text-blue-500 hover:text-blue-400">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default TelegramBot;