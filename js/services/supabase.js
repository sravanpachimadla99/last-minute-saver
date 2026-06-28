// ============================================
// SUPABASE CLIENT SERVICE
// Cloud database integration for real-time
// data sync across devices
// ============================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://yubdiololzrghqfrfden.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1YmRpb2xvbHpyZ2hxZnJmZGVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2NTc0NTgsImV4cCI6MjA5ODIzMzQ1OH0.iL-bb-Pb7nsALLEGyhgmVvGvow_JbGl5_IjdueS6m6k';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── Auth Helpers ──
export const SupabaseAuth = {
  async signUp(email, password, name) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  }
};

// ── Profile Helpers ──
export const SupabaseProfile = {
  async upsert(userId, profileData) {
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: userId, ...profileData }, { onConflict: 'id' });
    if (error) console.error('[Supabase] Profile upsert error:', error);
  },

  async get(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data;
  }
};

// ── Tasks Helpers ──
export const SupabaseTasks = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) { console.error('[Supabase] Tasks fetch error:', error); return []; }
    return data;
  },

  async upsert(userId, task) {
    const { error } = await supabase
      .from('tasks')
      .upsert({ ...task, user_id: userId }, { onConflict: 'id' });
    if (error) console.error('[Supabase] Task upsert error:', error);
  },

  async delete(taskId) {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) console.error('[Supabase] Task delete error:', error);
  }
};

// ── Goals Helpers ──
export const SupabaseGoals = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) { console.error('[Supabase] Goals fetch error:', error); return []; }
    return data;
  },

  async upsert(userId, goal) {
    const { error } = await supabase
      .from('goals')
      .upsert({ ...goal, user_id: userId }, { onConflict: 'id' });
    if (error) console.error('[Supabase] Goal upsert error:', error);
  },

  async delete(goalId) {
    const { error } = await supabase.from('goals').delete().eq('id', goalId);
    if (error) console.error('[Supabase] Goal delete error:', error);
  }
};

// ── Gamification Helpers ──
export const SupabaseGamification = {
  async upsert(userId, gamData) {
    const { error } = await supabase
      .from('gamification')
      .upsert({ id: userId, ...gamData }, { onConflict: 'id' });
    if (error) console.error('[Supabase] Gamification upsert error:', error);
  },

  async get(userId) {
    const { data, error } = await supabase
      .from('gamification')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data;
  }
};

export default supabase;
