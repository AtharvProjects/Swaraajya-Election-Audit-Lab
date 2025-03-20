
import { useState, useEffect } from 'react';
import { VoteIcon, ShieldCheckIcon, InfoIcon } from 'lucide-react';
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

const CastVote = () => {
  const { candidates, parties, castVote, getPartyById } = useVoting();
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [isVoteCast, setIsVoteCast] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  
  // In a real app, you would fetch the current voter's info
  const currentVoter = {
    id: "voter-01",
    name: "John Doe",
    hasVoted: false
  };
  
  // Check if voter has already voted
  useEffect(() => {
    setIsVoteCast(currentVoter.hasVoted);
  }, [currentVoter.hasVoted]);
  
  const handleVote = () => {
    if (selectedCandidate) {
      castVote(currentVoter.id, selectedCandidate);
      setIsVoteCast(true);
      setConfirmDialogOpen(false);
      
      // Show success message
      toast.success('Your vote has been cast successfully!', {
        description: 'Thank you for participating in the election.',
      });
      
      // Simulate a blockchain transaction waiting period
      toast.loading('Recording vote on blockchain...', {
        duration: 3000,
        onAutoClose: () => {
          toast.success('Vote successfully recorded on blockchain', {
            description: 'Your vote is now immutable and verifiable.'
          });
        }
      });
    }
  };
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar isAdmin={false} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold flex items-center">
                  <VoteIcon className="h-5 w-5 mr-2 text-primary" />
                  Cast Your Vote
                </h1>
                <p className="text-muted-foreground">Select a candidate to vote for</p>
              </div>
            </div>
            
            {/* Voting Status Card */}
            {isVoteCast ? (
              <Card className="mb-8 border-2 border-primary/50 animate-fade-in bg-emerald-50">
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
                </CardContent>
                <CardFooter className="bg-emerald-100/50 text-xs text-emerald-700 rounded-b-lg p-3">
                  <div className="flex items-center gap-1">
                    <InfoIcon className="h-3 w-3" />
                    <span>Blockchain Transaction ID: 0x7f9e8d7c6b5a4e3d2c1b0a9f8e7d6c5b4a3f2e1d</span>
                  </div>
                </CardFooter>
              </Card>
            ) : (
              <Card className="mb-8 border border-amber-200 animate-fade-in bg-amber-50">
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
                      <span>Review the candidates listed below.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs">2</div>
                      <span>Select the candidate you wish to vote for.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs">3</div>
                      <span>Confirm your selection - you cannot change your vote once cast.</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            )}
            
            {/* Candidates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {candidates.map((candidate) => {
                const party = getPartyById(candidate.partyId);
                
                return (
                  <Card 
                    key={candidate.id}
                    className={`animate-fade-in overflow-hidden transition-all duration-300 hover:shadow-md ${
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
                            <Button className="w-full">Vote for this candidate</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirm Your Vote</AlertDialogTitle>
                              <AlertDialogDescription>
                                You are about to cast your vote for <strong>{candidate.name}</strong>{" "}
                                from {party?.name}. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleVote}
                                className="bg-primary text-primary-foreground hover:bg-primary/90"
                              >
                                Confirm Vote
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
