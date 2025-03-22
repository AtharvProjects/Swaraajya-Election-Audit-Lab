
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

### 3. Set Up Environment Variables (REQUIRED for permanent data storage)

Create a `.env` file in the root of your project:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with your actual Supabase credentials.

**IMPORTANT: For permanent data storage**
- You must configure these environment variables with a real Supabase account
- Without these variables, the app will use an in-memory database that resets when you refresh
- Follow the detailed Supabase setup instructions in [supabase-setup.md](./supabase-setup.md)

### 4. Start the Development Server

```sh
npm run dev
```

Your app should now be running at http://localhost:5173/

## Additional Setup

For complete functionality with permanent data storage, you'll need to set up:

1. [Supabase Database](./supabase-setup.md) - Essential for permanent data storage
2. [Blockchain with Ganache](./blockchain-setup.md)

## Deployment

For deployment with permanent data storage, you can use services like:
- [Netlify](https://www.netlify.com/)
- [Vercel](https://vercel.com/)
- [GitHub Pages](https://pages.github.com/)

Simply connect your repository to these services and they will automatically build and deploy your application.

**Important:** When deploying, make sure to configure your environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) in your deployment platform's settings.
