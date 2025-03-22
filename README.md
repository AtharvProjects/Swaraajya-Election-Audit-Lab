
# BlockVote - Blockchain-based E-Voting System

BlockVote is a secure, transparent, and user-friendly e-voting platform built on blockchain technology. It provides an immutable record of all votes cast, ensuring the integrity of the electoral process.

## Project info

**URL**: https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279

## Demo

Visit our [live demo](https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279) to explore BlockVote's features.

## Features

- **Secure Voting**: Every vote is encrypted and stored securely on the blockchain
- **Immutable Records**: Once cast, votes cannot be altered or tampered with
- **Real-time Results**: View election results as they happen with full transparency
- **Admin Dashboard**: Manage elections, candidates, and voters
- **Voter Portal**: Simple interface for voters to cast their ballots

## Step-by-Step Setup Guide

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or newer)
- [npm](https://www.npmjs.com/) (v7 or newer)
- Git
- A free Supabase account (for the database)

### 1. Clone the Repository

```sh
# Clone the repository using the project's Git URL
git clone https://github.com/yourusername/blockvote.git

# Navigate to the project directory
cd blockvote
```

### 2. Install Dependencies

```sh
# Install the necessary dependencies
npm install
```

### 3. Set Up a Free Supabase Database

1. **Create a Supabase Account**:
   - Go to [Supabase](https://supabase.io/) and sign up for a free account
   - Create a new project and note down your project URL and anon key

2. **Set Up Your Database Tables**:

   Create the following tables in your Supabase dashboard:

   **Users Table**:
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

   **Parties Table**:
   ```sql
   CREATE TABLE parties (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     name TEXT NOT NULL,
     logo_url TEXT,
     description TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

   **Candidates Table**:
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

   **Votes Table**:
   ```sql
   CREATE TABLE votes (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     voter_id UUID REFERENCES users(id),
     candidate_id UUID REFERENCES candidates(id),
     timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     hash TEXT NOT NULL
   );
   ```

3. **Set Up Authentication**:
   - In your Supabase dashboard, go to Authentication > Settings
   - Enable Email auth provider
   - Configure other settings as needed

### 4. Connect Your Project to Supabase

1. Create a `.env.local` file in the root of your project with the following content:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values from your Supabase project.

### 5. Install the Supabase Client

```sh
npm install @supabase/supabase-js
```

### 6. Create a Supabase Client File

Create a file `src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 7. Start the Development Server

```sh
npm run dev
```

Your app should now be running at http://localhost:5173/ and connected to your Supabase database.

### 8. Optional: Deploy Your Application

For deployment, you can use services like:
- [Netlify](https://www.netlify.com/)
- [Vercel](https://vercel.com/)
- [GitHub Pages](https://pages.github.com/)

Simply connect your repository to these services and they will automatically build and deploy your application.

## Alternative Ways to Edit This Code

### Use Lovable

Simply visit the [Lovable Project](https://lovable.dev/projects/7ccee7af-6581-4dc8-ba6d-8852650d9279) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

### Use your preferred IDE

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

### Edit a file directly in GitHub

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

### Use GitHub Codespaces

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Technologies Used

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (for authentication and database)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
