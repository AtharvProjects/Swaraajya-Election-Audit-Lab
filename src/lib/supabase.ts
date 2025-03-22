
import { createClient } from '@supabase/supabase-js';

// Use environment variables with proper defaults
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if environment variables are properly set
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
}

// Create a mock client that implements method chaining properly and generates mock data
const createMockClient = () => {
  // Storage for mock data
  const mockDb = {
    parties: [] as any[],
    candidates: [] as any[],
    users: [] as any[],
    votes: [] as any[]
  };
  
  // Helper to generate UUIDs for mock data
  const generateUuid = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };
  
  // Base query builder with methods that auto-generate data when needed
  const createQueryBuilder = (table: keyof typeof mockDb) => {
    let filters: any[] = [];
    let selectedFields: string[] | null = null;
    let limitCount: number | null = null;
    let orderField: string | null = null;
    let orderDirection: 'asc' | 'desc' = 'asc';
    let insertData: any[] = [];
    let updateData: any = {};
    let operation: 'select' | 'insert' | 'update' | 'delete' = 'select';
    
    const executeQuery = () => {
      try {
        // Different operations based on the operation type
        switch (operation) {
          case 'select': {
            let result = [...mockDb[table]];
            
            // Apply filters if any
            if (filters.length > 0) {
              filters.forEach(filter => {
                if (filter.type === 'eq') {
                  result = result.filter(item => item[filter.field] === filter.value);
                }
              });
            }
            
            // Apply ordering
            if (orderField) {
              result.sort((a, b) => {
                if (a[orderField] < b[orderField]) return orderDirection === 'asc' ? -1 : 1;
                if (a[orderField] > b[orderField]) return orderDirection === 'asc' ? 1 : -1;
                return 0;
              });
            }
            
            // Apply limit
            if (limitCount !== null) {
              result = result.slice(0, limitCount);
            }
            
            return { data: result, error: null };
          }
          case 'insert': {
            const newItems = insertData.map(item => {
              const timestamp = new Date().toISOString();
              return {
                ...item,
                id: generateUuid(),
                created_at: timestamp
              };
            });
            
            mockDb[table] = [...mockDb[table], ...newItems];
            return { data: newItems.length === 1 ? newItems[0] : newItems, error: null };
          }
          case 'update': {
            let updatedItem = null;
            mockDb[table] = mockDb[table].map(item => {
              if (filters.some(filter => 
                filter.type === 'eq' && 
                filter.field === 'id' && 
                filter.value === item.id
              )) {
                updatedItem = { ...item, ...updateData };
                return updatedItem;
              }
              return item;
            });
            return { data: updatedItem, error: null };
          }
          case 'delete': {
            const initialLength = mockDb[table].length;
            mockDb[table] = mockDb[table].filter(item => 
              !filters.some(filter => 
                filter.type === 'eq' && 
                filter.field === 'id' && 
                filter.value === item.id
              )
            );
            return { data: { count: initialLength - mockDb[table].length }, error: null };
          }
        }
      } catch (error) {
        console.error(`Mock DB error:`, error);
        return { data: null, error: new Error('Mock DB operation failed') };
      }
    };
    
    const methods = {
      // SELECT operations
      select: (fields?: string) => {
        selectedFields = fields?.split(',').map(f => f.trim()) || null;
        return methods;
      },
      order: (field: string, options?: { ascending?: boolean }) => {
        orderField = field;
        orderDirection = options?.ascending === false ? 'desc' : 'asc';
        return methods;
      },
      limit: (count: number) => {
        limitCount = count;
        return methods;
      },
      single: () => {
        limitCount = 1;
        const result = executeQuery();
        const singleResult = result.data ? 
          Array.isArray(result.data) ? result.data[0] || null : result.data 
          : null;
        return { data: singleResult, error: result.error };
      },
      
      // Filter operations
      eq: (field: string, value: any) => {
        filters.push({ type: 'eq', field, value });
        return methods;
      },
      // Add other filter methods as needed
      
      // Mutation operations
      insert: (data: any | any[]) => {
        operation = 'insert';
        insertData = Array.isArray(data) ? data : [data];
        return methods;
      },
      update: (data: any) => {
        operation = 'update';
        updateData = data;
        return methods;
      },
      delete: () => {
        operation = 'delete';
        return methods;
      },
      
      // Execute the query
      then: (callback: any) => {
        Promise.resolve(executeQuery()).then(callback);
        return methods;
      }
    };
    
    // Define data and error properties
    Object.defineProperties(methods, {
      data: { 
        get: () => executeQuery().data 
      },
      error: { 
        get: () => executeQuery().error 
      }
    });
    
    return methods;
  };
  
  // Create the mock client with all necessary methods
  return {
    from: (table: string) => createQueryBuilder(table as keyof typeof mockDb),
    auth: {
      signIn: () => ({ data: null, error: new Error('Supabase not configured') }),
      signUp: () => ({ data: null, error: new Error('Supabase not configured') }),
      signOut: () => ({ data: null, error: new Error('Supabase not configured') }),
      getUser: () => ({ data: null, error: new Error('Supabase not configured') }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    storage: {
      from: () => ({
        upload: () => ({ data: null, error: new Error('Supabase not configured') }),
        download: () => ({ data: null, error: new Error('Supabase not configured') }),
        list: () => ({ data: [], error: new Error('Supabase not configured') }),
        remove: () => ({ data: null, error: new Error('Supabase not configured') }),
        getPublicUrl: () => ({ data: { publicUrl: '' }, error: null }),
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
