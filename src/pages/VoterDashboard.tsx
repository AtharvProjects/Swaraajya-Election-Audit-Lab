
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VoteIcon, InfoIcon, UsersIcon, FlagIcon, BarChart3Icon } from 'lucide-react';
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

const VoterDashboard = () => {
  const { parties, candidates, votes, voters } = useVoting();
  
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
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar isAdmin={false} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold">Welcome, {currentVoter.name}</h1>
                <p className="text-muted-foreground">Your voting dashboard</p>
              </div>
              
              <Link to="/cast-vote" className="mt-4 md:mt-0">
                <Button size="lg" className="flex items-center gap-2">
                  <VoteIcon className="h-5 w-5" />
                  {currentVoter.hasVoted ? "View Your Vote" : "Cast Your Vote"}
                </Button>
              </Link>
            </div>
            
            {/* Status Card */}
            <Card className="mb-8 border-2 border-primary/50 animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <InfoIcon className="h-5 w-5 text-primary" />
                  Voting Status
                </CardTitle>
                <CardDescription>
                  Your current voting status and information.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p className="font-medium flex items-center gap-2">
                      {currentVoter.hasVoted ? (
                        <>
                          <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                          Vote Cast
                        </>
                      ) : (
                        <>
                          <span className="inline-block w-2 h-2 rounded-full bg-amber-500"></span>
                          Not Voted Yet
                        </>
                      )}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Voter ID</p>
                    <p className="font-medium">{currentVoter.id}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground">
                  All votes are securely stored on the blockchain and cannot be altered.
                </p>
              </CardFooter>
            </Card>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <DashboardCard 
                title="Total Candidates" 
                value={candidates.length}
                icon={<UsersIcon className="h-5 w-5" />}
                className="animate-fade-in delay-100"
                valueClassName="text-emerald-500"
              />
              <DashboardCard 
                title="Total Parties" 
                value={parties.length}
                icon={<FlagIcon className="h-5 w-5" />}
                className="animate-fade-in delay-150"
                valueClassName="text-blue-500"
              />
              <DashboardCard 
                title="Total Votes Cast" 
                value={votes.length}
                icon={<BarChart3Icon className="h-5 w-5" />}
                className="animate-fade-in delay-200"
                valueClassName="text-amber-500"
              />
            </div>
            
            {/* Election Info */}
            <Card className="animate-fade-in delay-300">
              <CardHeader>
                <CardTitle>Current Election</CardTitle>
                <CardDescription>
                  Information about the ongoing election.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Election Name</p>
                      <p className="font-medium">General Election 2023</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Status</p>
                      <p className="font-medium flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                        In Progress
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Start Date</p>
                      <p className="font-medium">Nov 1, 2023</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">End Date</p>
                      <p className="font-medium">Nov 15, 2023</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link to="/cast-vote">
                  <Button variant="outline">View Candidates</Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default VoterDashboard;
