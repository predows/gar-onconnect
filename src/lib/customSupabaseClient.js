import { createClient } from '@supabase/supabase-js';

// Mantém só o endereço base (https://xxxxx.supabase.co), mesmo que a URL do .env venha com /rest/v1 ou "/" no final.
const supabaseUrl = new URL(import.meta.env.VITE_SUPABASE_URL).origin;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);