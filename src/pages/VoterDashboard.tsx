
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VoteIcon, InfoIcon, UsersIcon, FlagIcon, BarChart3Icon, AlertTriangleIcon, Wallet } from 'lucide-react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import DashboardCard from '@/components/DashboardCard';
import { useVoting } from '@/context/useVoting';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import blockchainService from '@/services/blockchainService';

const VoterDashboard = () => {
  const { parties, candidates, votes, voters, isElectionStarted } = useVoting();
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  // In a real app, you would fetch the current user/voter info
  const [currentVoter, setCurrentVoter] = useState({
    id: "voter-01",
    name: "John Doe",
    email: "john.doe@example.com",
    hasVoted: false
  });
  
  // Update the current voter status based on voters data
  useEffect(() => {
    // Find the voter in our data (in a real app, this would be the logged-in user)
    const foundVoter = voters.find(v => v.id === currentVoter.id);
    if (foundVoter) {
      setCurrentVoter(prev => ({
        ...prev,
        hasVoted: foundVoter.hasVoted
      }));
    }
  }, [voters, currentVoter.id]);
  
  // Check wallet connection status
  useEffect(() => {
    const checkWallet = async () => {
      try {
        if (await blockchainService.init()) {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0]);
            setWalletConnected(true);
          }
        }
      } catch (error) {
        console.error("Error checking wallet:", error);
      }
    };
    
    checkWallet();
    
    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setWalletConnected(true);
        } else {
          setWalletAddress(null);
          setWalletConnected(false);
        }
      });
    }
    
    return () => {
      // Clean up listeners
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
      }
    };
  }, []);
  
  const connectWallet = async () => {
    try {
      await blockchainService.init();
      const account = await blockchainService.requestAccount();
      if (account) {
        setWalletAddress(account);
        setWalletConnected(true);
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  };
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar isAdmin={false} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header isAdmin={false} />
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Voter Dashboard</h1>
              
              {/* Wallet connection status */}
              <div>
                {walletConnected ? (
                  <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-2 rounded-lg">
                    <Wallet className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress?.length - 4)}
                    </span>
                  </div>
                ) : (
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2"
                    onClick={connectWallet}
                  >
                    <Wallet className="h-4 w-4" />
                    Connect Wallet
                  </Button>
                )}
              </div>
            </div>
            
            {/* Blockchain info */}
            <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Wallet className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-800">Blockchain-Powered Voting</h3>
                  <p className="text-blue-700 text-sm">
                    This election uses blockchain technology for transparent and tamper-proof voting.
                    Connect your MetaMask wallet to participate in the blockchain voting process.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Election status alert */}
            {!isElectionStarted && (
              <div className="mb-8 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangleIcon className="h-5 w-5 text-amber-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-amber-800">Election Not Started</h3>
                  <p className="text-amber-700 text-sm">
                    The election has not started yet. Please wait for the administrator to start the election before casting your vote.
                  </p>
                </div>
              </div>
            )}
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <DashboardCard 
                title="Total Parties" 
                value={parties.length} 
                icon={<FlagIcon className="h-5 w-5" />}
                className="animate-fade-in"
                valueClassName="text-blue-500"
              />
              <DashboardCard 
                title="Total Candidates" 
                value={candidates.length} 
                icon={<UsersIcon className="h-5 w-5" />}
                className="animate-fade-in delay-75"
                valueClassName="text-emerald-500"
              />
              <DashboardCard 
                title="Total Votes Cast" 
                value={votes.length} 
                icon={<VoteIcon className="h-5 w-5" />}
                className="animate-fade-in delay-150"
                valueClassName="text-amber-500"
              />
            </div>
            
            {/* Voting Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card className="animate-fade-in delay-200">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <VoteIcon className="h-5 w-5 mr-2 text-primary" />
                    Your Vote
                  </CardTitle>
                  <CardDescription>
                    Cast your vote for the candidate of your choice
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {currentVoter.hasVoted ? (
                    <div className="bg-green-50 text-green-700 rounded-lg p-4 flex items-start gap-3">
                      <div className="bg-green-100 rounded-full p-1">
                        <VoteIcon className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-green-800">Vote Cast Successfully</h3>
                        <p className="text-sm">
                          You have already cast your vote in this election.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="mb-4">
                        {isElectionStarted ? 
                          "You haven't cast your vote yet. Click the button below to vote." : 
                          "The election has not started yet. Please check back later."}
                      </p>
                      
                      <Button 
                        asChild
                        disabled={!isElectionStarted}
                        className="w-full sm:w-auto"
                      >
                        <Link to="/cast-vote">
                          <VoteIcon className="h-4 w-4 mr-2" />
                          Cast Your Vote
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card className="animate-fade-in delay-300">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3Icon className="h-5 w-5 mr-2 text-primary" />
                    Election Results
                  </CardTitle>
                  <CardDescription>
                    View the current standings of the election
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4">
                    <p className="mb-4">
                      Check the latest results and statistics of the ongoing election.
                    </p>
                    
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                      <Link to="/results">
                        <BarChart3Icon className="h-4 w-4 mr-2" />
                        View Results
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Additional Information */}
            <Card className="mb-6 animate-fade-in delay-400">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <InfoIcon className="h-5 w-5 mr-2 text-primary" />
                  How to Vote
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Connect your MetaMask wallet using the button at the top</li>
                  <li>Click on the "Cast Your Vote" button above</li>
                  <li>Browse through the list of candidates from different parties</li>
                  <li>Select your preferred candidate by clicking on their card</li>
                  <li>Confirm your selection and approve the blockchain transaction</li>
                  <li>Your vote will be securely recorded on the blockchain</li>
                </ol>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  Note: You can only vote once. Make sure to carefully review your selection before confirming.
                  The blockchain transaction requires a small amount of gas to process.
                </p>
              </CardFooter>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default VoterDashboard;
