
# BlockVote

A secure, transparent voting system powered by blockchain technology.

## Features

- **Blockchain-based voting**: Secure, tamper-proof vote recording using Ethereum blockchain
- **Admin Dashboard**: Manage candidates, parties, and voters
- **Real-time Results**: View election results with visual charts
- **Voter Authentication**: Secure login with Aadhaar verification
- **Responsive Design**: Works on desktop and mobile devices

## Quick Start

To run this project locally:

1. Clone this repository
2. Install dependencies with `npm install`
3. Start the dev server with `npm run dev`

For detailed setup instructions, see [docs/local-setup-guide.md](docs/local-setup-guide.md)

## Data Storage Options

BlockVote supports two data storage methods:

1. **Browser Storage**: No setup required, data persists in your browser
2. **Supabase Database**: For multi-device access and cloud storage

See [docs/supabase-setup.md](docs/supabase-setup.md) for database setup instructions.

## Blockchain Integration

BlockVote uses Ethereum/Ganache for blockchain integration. For local development:

1. Install and run [Ganache](https://trufflesuite.com/ganache/)
2. Configure [MetaMask](https://metamask.io/) to connect to your local blockchain
3. Follow setup instructions in [docs/blockchain-setup.md](docs/blockchain-setup.md)

## Documentation

- [Project Overview](docs/project-overview.md)
- [Features](docs/features.md)
- [Technologies](docs/technologies.md)
- [Local Setup Guide](docs/local-setup-guide.md)
- [Supabase Setup](docs/supabase-setup.md)
- [Blockchain Setup](docs/blockchain-setup.md)
- [Contributing](docs/contributing.md)

## License

MIT
