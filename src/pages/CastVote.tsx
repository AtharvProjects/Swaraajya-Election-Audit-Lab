
import { useState, useEffect } from 'react';
import { VoteIcon, ShieldCheckIcon, InfoIcon, Server, Lock } from 'lucide-react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useVoting } from '@/context/VotingContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { blockchainService } from '@/services/blockchainService';

const CastVote = () => {
  const { candidates, parties, castVote, getPartyById } = useVoting();
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [isVoteCast, setIsVoteCast] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  const [blockchainError, setBlockchainError] = useState<string | null>(null);
  
  useEffect(() => {
    const checkWalletConnection = async () => {
      if (blockchainService.isInitialized()) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0]);
            setWalletConnected(true);
          }
        } catch (error) {
          console.error("Error checking wallet connection:", error);
        }
      }
    };
    
    checkWalletConnection();
  }, []);
  
  const currentVoter = {
    id: "voter-01",
    name: "John Doe",
    hasVoted: false
  };
  
  useEffect(() => {
    setIsVoteCast(currentVoter.hasVoted);
    
    const checkBlockchainVoteStatus = async () => {
      if (walletConnected && walletAddress) {
        try {
          const hasVoted = await blockchainService.checkIfVoted(walletAddress);
          if (hasVoted) {
            setIsVoteCast(true);
            toast.info("You have already voted according to blockchain records");
          }
        } catch (error) {
          console.error("Error checking blockchain vote status:", error);
        }
      }
    };
    
    checkBlockchainVoteStatus();
  }, [currentVoter.hasVoted, walletConnected, walletAddress]);
  
  const connectWallet = async () => {
    setIsConnectingWallet(true);
    setBlockchainError(null);
    
    try {
      const account = await blockchainService.requestAccount();
      
      if (account) {
        setWalletAddress(account);
        setWalletConnected(true);
        
        toast.success("Wallet connected successfully!", {
          description: `Connected to address ${account}`,
        });
      } else {
        toast.error("Failed to connect wallet", {
          description: "No accounts available or user rejected the request.",
        });
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setBlockchainError(errorMessage);
      
      toast.error("Failed to connect wallet", {
        description: "Please make sure MetaMask is installed and unlocked.",
      });
    } finally {
      setIsConnectingWallet(false);
    }
  };
  
  const handleVote = async () => {
    if (selectedCandidate) {
      if (!walletConnected) {
        toast.error("Please connect your wallet first", {
          description: "A blockchain wallet is required to cast your vote.",
        });
        return;
      }
      
      // Store the toast ID so we can dismiss it later
      const toastId = toast.loading('Initiating blockchain transaction...', {
        duration: Infinity, // Set to Infinity so it doesn't auto-dismiss
      });
      
      try {
        const txHash = await blockchainService.castVote(selectedCandidate);
        
        if (txHash) {
          await castVote(currentVoter.id, selectedCandidate);
          setIsVoteCast(true);
          setConfirmDialogOpen(false);
          setTransactionHash(txHash);
          
          // Dismiss the loading toast
          toast.dismiss(toastId);
          
          toast.success('Your vote has been cast successfully!', {
            description: 'Thank you for participating in the election.',
          });
          
          toast.success('Vote successfully recorded on blockchain', {
            description: `Transaction hash: ${txHash.substring(0, 10)}...`,
          });
        }
      } catch (error) {
        console.error('Blockchain voting error:', error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        setBlockchainError(errorMessage);
        
        // Dismiss the loading toast
        toast.dismiss(toastId);
        
        toast.error('Failed to cast vote on blockchain', {
          description: errorMessage || 'Please try again or contact support.',
        });
      }
    }
  };
  
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar isAdmin={false} />
      
      <div className="flex-1 flex flex-col overflow-hidden blockchain-bg">
        <Header />
        
        <div className="blockchain-grid"></div>
        <div className="node-network">
          {[...Array(15)].map((_, i) => (
            <div 
              key={i} 
              className="node"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            ></div>
          ))}
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className="node-line"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 200 + 50}px`,
                transform: `rotate(${Math.random() * 360}deg)`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            ></div>
          ))}
        </div>
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold flex items-center">
                  <VoteIcon className="h-5 w-5 mr-2 text-primary" />
                  Cast Your Vote
                </h1>
                <p className="text-muted-foreground">Select a candidate to vote for</p>
              </div>
              
              {!walletConnected ? (
                <Button 
                  variant="outline" 
                  className="glass-effect px-4 py-2 flex items-center gap-2"
                  onClick={connectWallet}
                  disabled={isConnectingWallet}
                >
                  {isConnectingWallet ? (
                    <>
                      <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Server className="h-4 w-4" />
                      Connect Wallet
                    </>
                  )}
                </Button>
              ) : (
                <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full border border-green-200">
                  <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">{walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress.length - 4)}</span>
                </div>
              )}
            </div>
            
            {blockchainError && (
              <Card className="mb-8 border-2 border-red-300 animate-fade-in bg-red-50 glass-effect">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-red-600 text-base">
                    <InfoIcon className="h-5 w-5" />
                    Blockchain Connection Error
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-600">{blockchainError}</p>
                  <div className="mt-3">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-white hover:bg-red-50"
                      onClick={() => setBlockchainError(null)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {isVoteCast ? (
              <Card className="mb-8 border-2 border-primary/50 animate-fade-in bg-emerald-50 glass-effect">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-600">
                    <ShieldCheckIcon className="h-5 w-5" />
                    Vote Cast Successfully
                  </CardTitle>
                  <CardDescription>
                    Your vote has been securely recorded on the blockchain.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">
                    Thank you for participating in the election. Your vote is now immutable and verifiable
                    while maintaining your anonymity.
                  </p>
                  
                  <div className="mt-4 p-3 bg-emerald-100/50 rounded-lg text-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock className="h-4 w-4 text-emerald-700" />
                      <span className="font-medium text-emerald-800">Blockchain Verification</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-emerald-700">Network:</span>
                        <span className="font-mono text-emerald-900">Ethereum (Ganache)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-700">Block:</span>
                        <span className="font-mono text-emerald-900">#12345678</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-700">Gas Used:</span>
                        <span className="font-mono text-emerald-900">54,321 wei</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-emerald-100/50 text-xs text-emerald-700 rounded-b-lg p-3">
                  <div className="flex items-center gap-1 w-full overflow-hidden">
                    <InfoIcon className="h-3 w-3 flex-shrink-0" />
                    <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                      Transaction ID: {transactionHash || "0x7f9e8d7c6b5a4e3d2c1b0a9f8e7d6c5b4a3f2e1d"}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            ) : (
              <Card className="mb-8 border border-amber-200 animate-fade-in bg-amber-50 glass-effect">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-600">
                    <InfoIcon className="h-5 w-5" />
                    Voting Instructions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs">1</div>
                      <span>Connect your MetaMask wallet to enable secure blockchain voting.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs">2</div>
                      <span>Review the candidates listed below and make your selection.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs">3</div>
                      <span>Confirm your vote - after blockchain confirmation, your vote cannot be changed.</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {candidates.map((candidate) => {
                const party = getPartyById(candidate.partyId);
                
                return (
                  <Card 
                    key={candidate.id}
                    className={`animate-fade-in overflow-hidden transition-all duration-300 hover:shadow-md card-hover ${
                      selectedCandidate === candidate.id 
                        ? 'ring-2 ring-primary shadow-md' 
                        : ''
                    } ${
                      isVoteCast 
                        ? 'opacity-70 pointer-events-none' 
                        : 'cursor-pointer'
                    }`}
                    onClick={() => !isVoteCast && setSelectedCandidate(candidate.id)}
                  >
                    <div className="aspect-square relative overflow-hidden bg-secondary/30">
                      <Avatar className="w-full h-full rounded-none">
                        <AvatarImage src={candidate.imageUrl} alt={candidate.name} className="object-cover" />
                        <AvatarFallback className="text-4xl rounded-none">{candidate.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {selectedCandidate === candidate.id && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                          <div className="bg-white rounded-full p-2 shadow-lg">
                            <ShieldCheckIcon className="h-10 w-10 text-primary" />
                          </div>
                        </div>
                      )}
                    </div>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>{candidate.name}</CardTitle>
                        {party && (
                          <Badge variant="outline" className="text-xs">
                            {party.symbol} {party.name}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardFooter className="pt-0">
                      {selectedCandidate === candidate.id && !isVoteCast && (
                        <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                          <AlertDialogTrigger asChild>
                            <Button className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
                              Vote for this candidate
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="glass-effect border border-primary/20">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirm Your Vote</AlertDialogTitle>
                              <AlertDialogDescription>
                                You are about to cast your vote for <strong>{candidate.name}</strong>{" "}
                                from {party?.name}. This action will be recorded on the blockchain and cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="p-4 bg-secondary/20 rounded-lg my-2 text-sm">
                              <div className="flex justify-between mb-2">
                                <span>Network Fee:</span>
                                <span className="font-mono">~0.001 ETH</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Estimated Confirmation:</span>
                                <span className="font-mono">~15 seconds</span>
                              </div>
                            </div>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleVote}
                                className="bg-primary text-primary-foreground hover:bg-primary/90"
                                disabled={!walletConnected}
                              >
                                {!walletConnected ? 'Connect Wallet First' : 'Confirm Vote'}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CastVote;
