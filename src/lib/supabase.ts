
import { createClient } from '@supabase/supabase-js';

// Use environment variables with fallbacks for development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types for better TypeScript support
export type Party = {
  id: string;
  name: string;
  symbol: string;
  created_at?: string;
}

export type Candidate = {
  id: string;
  name: string;
  party_id: string;
  image_url: string;
  created_at?: string;
}

export type Voter = {
  id: string;
  name: string;
  email: string;
  aadhaar_number: string;
  has_voted: boolean;
  created_at?: string;
}

export type Vote = {
  id: string;
  voter_id: string;
  candidate_id: string;
  timestamp: string;
  hash?: string;
  blockchain_tx_hash?: string;
}
