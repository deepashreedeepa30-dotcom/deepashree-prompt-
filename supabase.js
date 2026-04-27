// ============================================
// Supabase Configuration
// ============================================
const SUPABASE_URL = "https://tyckwlfrsrhkhrzkmcvi.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR5Y2t3bGZyc3Joa2hyemttY3ZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyOTE1NTcsImV4cCI6MjA5Mjg2NzU1N30.E0Z3u6VmqyRd7ZJSjiyS7MRowUeBHuP7ceMz_ucAiVU";

// ============================================
// SupaClass - Wrapper for Supabase Operations
// ============================================
class SupaClass {
  constructor(url, key) {
    const { createClient } = window.supabase;
    this.client = createClient(url, key);
    this.table = "students";
  }

  async getAll() {
    try {
      const { data, error } = await this.client
        .from(this.table)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }

  async add(student) {
    try {
      const { data, error } = await this.client
        .from(this.table)
        .insert([student]);

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }

  async update(id, student) {
    try {
      const { data, error } = await this.client
        .from(this.table)
        .update(student)
        .eq("id", id);

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }

  async delete(id) {
    try {
      const { data, error } = await this.client
        .from(this.table)
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  }
}

// ============================================
// Initialize Supabase
// ============================================
window.supabaseInstance = null;

function initSupabase() {
  if (typeof window.supabase !== "undefined" && window.supabaseInstance === null) {
    window.supabaseInstance = new SupaClass(SUPABASE_URL, SUPABASE_KEY);
    console.log("✅ Supabase initialized successfully");
  } else if (typeof window.supabase === "undefined") {
    setTimeout(initSupabase, 100);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSupabase);
} else {
  initSupabase();
}

