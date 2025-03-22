
# Supabase Database Setup

This guide explains how to set up a free Supabase database for BlockVote.

## 1. Create a Supabase Account

- Go to [Supabase](https://supabase.io/) and sign up for a free account
- Create a new project and note down your project URL and anon key

## 2. Set Up Database Tables

Create the following tables in your Supabase dashboard:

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
  blockchain_tx_hash TEXT  -- New field to store blockchain transaction hash
);
```

## 3. Set Up Authentication

- In your Supabase dashboard, go to Authentication > Settings
- Enable Email auth provider
- Configure other settings as needed

## 4. Connect Your Project to Supabase

1. Create a `.env.local` file in the root of your project with:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

2. Install the Supabase client:
```sh
npm install @supabase/supabase-js
```

3. Create a Supabase client file at `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

Your Supabase database is now set up and connected to your BlockVote application!
