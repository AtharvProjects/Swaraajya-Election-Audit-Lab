import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Wallet } from 'lucide-react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useVoting } from '@/context/useVoting';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from 'sonner';
import blockchainService from '@/services/blockchainService';

const CastVote = () => {
  const navigate = useNavigate();
  const { 
    candidates, 
    parties, 
    voters, 
    castVote, 
    getPartyById,
    isElectionStarted
  } = useVoting();
  
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  // In a real app, you would get the current voter from authentication
  const currentVoter = voters.find(v => v.id === "voter-01");
  
  // Try to connect to MetaMask on load
  useEffect(() => {
    const checkWalletConnection = async () => {
      try {
        if (await blockchainService.init()) {
          // Force MetaMask to prompt for connection
          await window.ethereum.request({ 
            method: 'eth_requestAccounts',
            params: [] 
          });
          
          const account = await blockchainService.requestAccount();
          if (account) {
            setWalletAddress(account);
            setWalletConnected(true);
            console.log('Wallet connected:', account);
          }
        }
      } catch (error) {
        console.error('Error connecting to wallet:', error);
      }
    };
    
    checkWalletConnection();
  }, []);
  
  // Check if the user has already voted or if election hasn't started
  useEffect(() => {
    if (!isElectionStarted) {
      toast.error("The election has not started yet", {
        description: "Please wait for the administrator to start the election.",
      });
      navigate('/voter-dashboard');
    }
    else if (currentVoter && currentVoter.hasVoted) {
      toast.error("You have already voted", {
        description: "Each voter is only allowed to vote once.",
      });
      navigate('/voter-dashboard');
    }
  }, [currentVoter, navigate, isElectionStarted]);
  
  const handleCandidateSelect = (candidateId: string) => {
    setSelectedCandidate(candidateId);
  };
  
  const connectWallet = async () => {
    try {
      await blockchainService.init();
      
      // Force MetaMask popup with explicit parameters
      await window.ethereum.request({ 
        method: 'eth_requestAccounts',
        params: [] 
      });
      
      // Add delay to ensure MetaMask has time to process
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const account = await blockchainService.requestAccount();
      if (account) {
        setWalletAddress(account);
        setWalletConnected(true);
        toast.success('Wallet connected successfully', {
          description: `Connected to ${account.substring(0, 6)}...${account.substring(account.length - 4)}`
        });
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet', {
        description: 'Please make sure MetaMask is installed and unlocked'
      });
    }
  };
  
  const handleConfirmVote = async () => {
    if (!selectedCandidate || !currentVoter) return;
    
    setIsSubmitting(true);
    try {
      // Ensure MetaMask is connected before proceeding
      if (!walletConnected) {
        await connectWallet();
        if (!walletAddress) {
          throw new Error('Wallet connection required');
        }
      }
      
      console.log("Preparing to cast vote...");
      
      // Force a fresh MetaMask popup by explicitly requesting accounts with params
      await window.ethereum.request({ 
        method: 'eth_requestAccounts',
        params: []
      });
      
      // Add delay to ensure MetaMask has time to process
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log(`Casting vote: voter=${currentVoter.id}, candidate=${selectedCandidate}`);
      await castVote(currentVoter.id, selectedCandidate);
      
      setIsCompleted(true);
      setIsSubmitting(false);
      
      // Close the dialog automatically after a short delay
      setTimeout(() => {
        setIsConfirmDialogOpen(false);
        navigate('/voter-dashboard');
      }, 3000);
      
    } catch (error: any) {
      console.error('Error casting vote:', error);
      toast.error('Failed to cast vote', {
        description: error.message || 'Please try again or contact support if the problem persists.',
      });
      setIsSubmitting(false);
    }
  };
  
  // Group candidates by party for better organization
  const candidatesByParty: Record<string, typeof candidates> = {};
  candidates.forEach(candidate => {
    if (!candidatesByParty[candidate.partyId]) {
      candidatesByParty[candidate.partyId] = [];
    }
    candidatesByParty[candidate.partyId].push(candidate);
  });
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar isAdmin={false} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header isAdmin={false} />
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Cast Your Vote</h1>
                <p className="text-muted-foreground mt-2">
                  Select the candidate you want to vote for.
                </p>
              </div>
              
              {/* Wallet connection status */}
              <div>
                {walletConnected ? (
                  <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-2 rounded-lg">
                    <Wallet className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress.length - 4)}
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
            
            {!isElectionStarted ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
                <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-amber-800 mb-2">Election Not Started</h2>
                <p className="text-amber-700 mb-4">
                  The election has not been started by the administrator yet. 
                  Please check back later.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/voter-dashboard')}
                  className="mx-auto"
                >
                  Return to Dashboard
                </Button>
              </div>
            ) : (
              <>
                {/* Blockchain explainer */}
                <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Wallet className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-blue-800 mb-1">Blockchain Voting Enabled</h3>
                      <p className="text-blue-700 text-sm mb-2">
                        This election uses blockchain technology to ensure vote integrity and transparency.
                        Your vote will be stored securely on the blockchain.
                      </p>
                      {!walletConnected && (
                        <Button size="sm" variant="outline" onClick={connectWallet} className="mt-1">
                          Connect MetaMask
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Candidates by Party */}
                {Object.keys(candidatesByParty).map(partyId => {
                  const party = getPartyById(partyId);
                  if (!party) return null;
                  
                  return (
                    <div key={partyId} className="mb-10">
                      <div className="flex items-center mb-4">
                        <div 
                          className="w-8 h-8 rounded-full mr-3 flex items-center justify-center"
                          style={{ backgroundColor: hashStringToColor(party.name) }}
                        >
                          <span className="text-white text-sm font-bold">
                            {party.name.substring(0, 1)}
                          </span>
                        </div>
                        <h2 className="text-xl font-semibold">{party.name}</h2>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {candidatesByParty[partyId].map(candidate => (
                          <div 
                            key={candidate.id}
                            className={`
                              border rounded-lg p-4 cursor-pointer transition-all
                              ${selectedCandidate === candidate.id 
                                ? 'border-primary ring-2 ring-primary/30 bg-primary/5' 
                                : 'hover:border-primary/50 hover:bg-background'}
                            `}
                            onClick={() => handleCandidateSelect(candidate.id)}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h3 className="font-semibold text-lg">{candidate.name}</h3>
                                <p className="text-sm text-muted-foreground">{party.name}</p>
                              </div>
                              {candidate.imageUrl && (
                                <div className="w-16 h-16 rounded-full overflow-hidden border">
                                  <img 
                                    src={candidate.imageUrl} 
                                    alt={candidate.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                            </div>
                            
                            {selectedCandidate === candidate.id && (
                              <div className="mt-4 pt-4 border-t flex items-center text-primary">
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                <span className="text-sm font-medium">Selected</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                
                {/* Bottom action bar */}
                <div className="sticky bottom-0 bg-background border-t p-4 flex justify-between items-center">
                  {!walletConnected && (
                    <Button variant="outline" onClick={connectWallet}>
                      <Wallet className="h-4 w-4 mr-2" />
                      Connect Wallet
                    </Button>
                  )}
                  
                  <div className={`flex justify-${walletConnected ? 'end' : 'end'} flex-1`}>
                    <Button
                      disabled={!selectedCandidate || !walletConnected}
                      onClick={() => setIsConfirmDialogOpen(true)}
                    >
                      Continue to Confirm Vote
                    </Button>
                  </div>
                </div>
                
                {/* Confirmation Dialog */}
                <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Your Vote</DialogTitle>
                      <DialogDescription>
                        Please review your selection before submitting your vote.
                        This action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    
                    {selectedCandidate && (
                      <div className="py-4">
                        {isCompleted ? (
                          <div className="text-center py-6">
                            <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Vote Cast Successfully!</h3>
                            <p className="text-muted-foreground">
                              Your vote has been securely recorded on the blockchain.
                              Redirecting you to the dashboard...
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="mb-4 p-4 bg-secondary/50 rounded-lg">
                              {(() => {
                                const candidate = candidates.find(c => c.id === selectedCandidate);
                                const party = candidate ? getPartyById(candidate.partyId) : undefined;
                                
                                return (
                                  <div className="flex items-center">
                                    {candidate?.imageUrl && (
                                      <div className="w-12 h-12 rounded-full overflow-hidden border mr-4">
                                        <img 
                                          src={candidate.imageUrl} 
                                          alt={candidate.name || "Candidate"}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                    )}
                                    <div>
                                      <h3 className="font-medium">{candidate?.name}</h3>
                                      <p className="text-sm text-muted-foreground">{party?.name}</p>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                            
                            <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                              <p className="text-sm text-blue-800 mb-2 font-medium">
                                Blockchain Transaction Information
                              </p>
                              <p className="text-xs text-blue-700">
                                Your vote will be sent as a transaction to the blockchain using MetaMask.
                                You'll need to confirm this transaction in the MetaMask popup.
                              </p>
                              {walletConnected && (
                                <p className="text-xs text-blue-700 mt-2">
                                  Connected wallet: {walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress.length - 4)}
                                </p>
                              )}
                            </div>
                            
                            <p className="text-amber-600 text-sm mb-4">
                              Warning: Once submitted, your vote cannot be changed, and you won't be able to vote again in this election.
                            </p>
                          </>
                        )}
                      </div>
                    )}
                    
                    <DialogFooter>
                      {!isCompleted && (
                        <>
                          <Button 
                            variant="outline" 
                            onClick={() => setIsConfirmDialogOpen(false)}
                            disabled={isSubmitting}
                          >
                            Go Back
                          </Button>
                          <Button 
                            onClick={handleConfirmVote}
                            disabled={isSubmitting || !selectedCandidate || !walletConnected}
                          >
                            {isSubmitting ? 'Submitting...' : 'Submit Vote'}
                          </Button>
                        </>
                      )}
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

// Helper function to generate consistent colors for parties
const hashStringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const colors = [
    '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6',
    '#1abc9c', '#d35400', '#34495e', '#7f8c8d', '#27ae60'
  ];
  
  return colors[Math.abs(hash) % colors.length];
};

export default CastVote;
