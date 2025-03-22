
import { createClient } from '@supabase/supabase-js';

// Use environment variables with proper defaults
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if environment variables are properly set
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
}

// Create a mock client that implements method chaining properly
const createMockClient = () => {
  // Basic response factory
  const createResponse = (data: any = null, errorMessage = 'Supabase not configured') => ({
    data,
    error: new Error(errorMessage)
  });
  
  // Create a chainable query builder that always returns empty results
  const createQueryBuilder = () => {
    const methods = {
      select: () => createResponse([]),
      insert: () => createResponse(null),
      update: () => createResponse(null),
      delete: () => createResponse(null),
      eq: () => methods,
      order: () => methods,
      single: () => createResponse(null),
      match: () => methods,
      in: () => methods,
      limit: () => methods,
      range: () => methods,
      gt: () => methods,
      lt: () => methods,
      gte: () => methods,
      lte: () => methods,
      not: () => methods,
      or: () => methods,
      filter: () => methods,
      contains: () => methods,
      textSearch: () => methods,
      neq: () => methods,
      like: () => methods,
      ilike: () => methods,
    };
    
    return methods;
  };
  
  // Create the mock client
  return {
    from: () => createQueryBuilder(),
    auth: {
      signIn: () => createResponse(null),
      signUp: () => createResponse(null),
      signOut: () => createResponse(null),
      getUser: () => createResponse(null),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    storage: {
      from: () => ({
        upload: () => createResponse(null),
        download: () => createResponse(null),
        list: () => createResponse([]),
        remove: () => createResponse(null),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
};

// Create the real client or use the mock client
const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient();

// Log initialization for debugging
console.log('Supabase client initialized with URL:', supabaseUrl ? supabaseUrl : 'MISSING');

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

export { supabase };
