
import { createClient } from '@supabase/supabase-js';

// Use environment variables with proper defaults
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if environment variables are properly set
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
}

// Create the Supabase client
export const supabase = createClient(
  supabaseUrl || '', 
  supabaseAnonKey || ''
);

// Log initialization for debugging
console.log('Supabase client initialized with URL:', supabaseUrl);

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
