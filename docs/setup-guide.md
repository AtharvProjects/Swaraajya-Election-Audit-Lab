
# Step-by-Step Setup Guide

This guide will walk you through setting up BlockVote on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v16 or newer)
- [npm](https://www.npmjs.com/) (v7 or newer)
- Git
- [Ganache](https://trufflesuite.com/ganache/) (for local blockchain)
- [MetaMask](https://metamask.io/) browser extension
- A free Supabase account (for the database)

## Installation Steps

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

### 3. Set Up Environment Variables

Create a `.env` file in the root of your project:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with your actual Supabase credentials.

**IMPORTANT TROUBLESHOOTING TIP:** 
- The application will not connect to the database without proper Supabase credentials
- You must create the `.env` file as shown above with valid credentials
- Replace `your_supabase_project_url` with the actual URL from your Supabase dashboard (looks like: https://abcdefghijklm.supabase.co)
- Replace `your_supabase_anon_key` with the actual anon key from your Supabase dashboard (a long string of characters)
- After creating the .env file, restart your development server for the changes to take effect
- If you see errors about "Supabase not configured", this means your environment variables are not set up correctly
- The app will show a functional UI even with missing database credentials, but database operations will fail

### 4. Start the Development Server

```sh
npm run dev
```

Your app should now be running at http://localhost:5173/

## Additional Setup

For complete functionality, you'll need to set up:

1. [Supabase Database](./supabase-setup.md)
2. [Blockchain with Ganache](./blockchain-setup.md)

## Deployment

For deployment, you can use services like:
- [Netlify](https://www.netlify.com/)
- [Vercel](https://vercel.com/)
- [GitHub Pages](https://pages.github.com/)

Simply connect your repository to these services and they will automatically build and deploy your application.
