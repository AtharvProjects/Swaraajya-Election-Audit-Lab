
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
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  aadhaar_number TEXT UNIQUE NOT NULL,
  has_voted BOOLEAN NOT NULL DEFAULT false,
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
  symbol TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Candidates Table
```sql
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  party_id UUID REFERENCES parties(id),
  image_url TEXT,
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

## Step 6: Enable Row Level Security (RLS)

For better security, enable Row Level Security on all tables and create appropriate policies:

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Create policies (simplified for demo - adjust according to your security needs)
CREATE POLICY "Allow public read access to parties" ON parties FOR SELECT USING (true);
CREATE POLICY "Allow public read access to candidates" ON candidates FOR SELECT USING (true);
CREATE POLICY "Allow insert to parties for authenticated users" ON parties FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow insert to candidates for authenticated users" ON candidates FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

## Step 7: Test Your Database Connection

After setting up the environment variables and creating all required tables, start your application and test if the connection to Supabase is working:

1. Navigate to the "Manage Parties" page in the admin section
2. Try to add a new party
3. Check if the party appears in the list
4. Also check your Supabase dashboard to confirm the data was stored

## Troubleshooting

- If you see connection errors, verify your environment variables are correct
- Check network requests in your browser's dev tools for specific error messages
- Review Supabase logs in the dashboard for any backend errors
- Make sure your IP is not blocked by Supabase (check Authentication > Policies)

## Next Steps

After successfully setting up the database:

1. Add sample data for testing
2. Configure authentication if needed
3. Implement more sophisticated security policies based on your requirements
4. Consider adding serverless functions for more complex operations

Your Supabase database is now set up and ready to use with your BlockVote application!
