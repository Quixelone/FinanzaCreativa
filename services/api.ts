
import { supabase } from '../lib/supabase';
import { Strategy, Trade } from '../types';

// Helper to map DB Snake_Case to Frontend CamelCase
const mapStrategyFromDB = (s: any): Strategy => ({
  id: s.id,
  user_id: s.user_id,
  name: s.name,
  duration: Number(s.duration),
  pac: Number(s.pac),
  frequency: s.frequency,
  customDays: s.custom_days,
  currentCapital: Number(s.current_capital),
  performance: Number(s.performance),
  status: s.status,
  target: Number(s.target),
  reinvest: s.reinvest,
  createdAt: s.created_at ? s.created_at.split('T')[0] : ''
});

const mapTradeFromDB = (t: any): Trade => ({
  id: t.id,
  user_id: t.user_id,
  date: t.date,
  strategyId: t.strategy_id,
  type: t.type,
  strike: Number(t.strike),
  premium: Number(t.premium),
  btcPrice: Number(t.btc_price),
  status: t.status,
  isWarrantyTriggered: t.is_warranty_triggered,
  bonusAmount: Number(t.bonus_amount),
  notes: t.notes
});

export const api = {
  // --- STRATEGIES ---
  getStrategies: async () => {
    const { data, error } = await supabase
      .from('strategies')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data.map(mapStrategyFromDB);
  },

  createStrategy: async (strategy: Strategy) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const dbPayload = {
      user_id: user.id,
      name: strategy.name,
      duration: strategy.duration,
      pac: strategy.pac,
      frequency: strategy.frequency,
      custom_days: strategy.customDays || null,
      current_capital: strategy.currentCapital,
      performance: strategy.performance,
      status: strategy.status,
      target: strategy.target,
      reinvest: strategy.reinvest
    };

    const { data, error } = await supabase
      .from('strategies')
      .insert(dbPayload)
      .select()
      .single();

    if (error) throw error;
    return mapStrategyFromDB(data);
  },

  // --- TRADES ---
  getTrades: async () => {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .order('date', { ascending: false });

    if (error) throw error;
    return data.map(mapTradeFromDB);
  },

  createTrade: async (trade: Trade) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const dbPayload = {
      user_id: user.id,
      strategy_id: trade.strategyId,
      date: trade.date,
      type: trade.type,
      strike: trade.strike,
      premium: trade.premium,
      btc_price: trade.btcPrice,
      status: trade.status,
      is_warranty_triggered: trade.isWarrantyTriggered,
      bonus_amount: trade.bonusAmount || 0,
      notes: trade.notes || ''
    };

    const { data, error } = await supabase
      .from('trades')
      .insert(dbPayload)
      .select()
      .single();
      
    if (error) throw error;
    return mapTradeFromDB(data);
  },

  updateTrade: async (trade: Trade) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const dbPayload = {
      strategy_id: trade.strategyId,
      date: trade.date,
      type: trade.type,
      strike: trade.strike,
      premium: trade.premium,
      btc_price: trade.btcPrice,
      status: trade.status,
      is_warranty_triggered: trade.isWarrantyTriggered,
      bonus_amount: trade.bonusAmount || 0,
      notes: trade.notes || ''
    };

    const { data, error } = await supabase
      .from('trades')
      .update(dbPayload)
      .eq('id', trade.id)
      .select()
      .single();

    if (error) throw error;
    return mapTradeFromDB(data);
  },

  deleteTrade: async (id: number) => {
    const { error } = await supabase
      .from('trades')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
};
