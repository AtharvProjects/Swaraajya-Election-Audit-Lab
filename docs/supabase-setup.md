
# Supabase Database Setup (Free)

This guide explains how to set up a free Supabase database for BlockVote.

## Step 1: Create a Supabase Account

- Go to [Supabase](https://supabase.io/) and sign up for a free account
- Choose the free tier when creating your account

## Step 2: Create a New Project

- Click "New Project" in the Supabase dashboard
- Enter a name for your project (e.g., "BlockVote")
- Set a secure password for the database
- Select the region closest to you
- Click "Create New Project"

## Step 3: Get Your API Keys

- In your project dashboard, go to Settings > API
- Note down your:
  - Project URL
  - anon/public key

## Step 4: Set Up Environment Variables

Create a `.env.local` file in the root of your BlockVote project with:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Step 5: Create Database Tables

Go to the SQL Editor in your Supabase dashboard and run the following SQL commands:

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'voter',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);
```

### Parties Table
```sql
CREATE TABLE parties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Candidates Table
```sql
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  party_id UUID REFERENCES parties(id),
  position TEXT NOT NULL,
  bio TEXT,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Votes Table
```sql
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  voter_id UUID REFERENCES users(id),
  candidate_id UUID REFERENCES candidates(id),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  hash TEXT NOT NULL,
  blockchain_tx_hash TEXT  -- To store blockchain transaction hash
);
```

## Step 6: Set Up Authentication

- In your Supabase dashboard, go to Authentication > Settings
- Enable Email auth provider
- Configure email templates if desired
- Set your site URL to your local development URL (e.g., http://localhost:5173)

## Step 7: Connect Your App to Supabase

1. Install the Supabase client in your project:
```sh
npm install @supabase/supabase-js
```

2. Create a Supabase client file at `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

3. Import and use the Supabase client in your components:
```typescript
import { supabase } from '@/lib/supabase';

// Example query
const getUsers = async () => {
  const { data, error } = await supabase.from('users').select('*');
  
  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }
  
  return data;
};
```

Your Supabase database is now set up and ready to use with your BlockVote application!
