
import { useState } from 'react';
import { BarChart3Icon, FlagIcon, UsersIcon, UserIcon, VoteIcon, PlayIcon, SquareIcon } from 'lucide-react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import DashboardCard from '@/components/DashboardCard';
import { useVoting } from '@/context/useVoting';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const AdminDashboard = () => {
  const { 
    parties, 
    candidates, 
    voters, 
    votes, 
    getVotesByParty, 
    getPartyById, 
    isElectionStarted,
    startElection,
    stopElection 
  } = useVoting();
  
  // Prepare data for the chart
  const votesByParty = getVotesByParty();
  const chartData = parties.map(party => ({
    name: party.name,
    votes: votesByParty[party.id] || 0,
    color: hashStringToColor(party.name)
  }));

  // Function to generate a color based on a string (party name)
  function hashStringToColor(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const colors = [
      '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6',
      '#1abc9c', '#d35400', '#34495e', '#7f8c8d', '#27ae60'
    ];
    
    return colors[Math.abs(hash) % colors.length];
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isAdmin={true} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header isAdmin={true} />
        
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              
              <div className="flex gap-2">
                {isElectionStarted ? (
                  <Button 
                    variant="destructive" 
                    onClick={stopElection}
                    className="flex items-center gap-2"
                  >
                    <SquareIcon className="h-4 w-4" />
                    Stop Election
                  </Button>
                ) : (
                  <Button 
                    variant="default" 
                    onClick={startElection}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <PlayIcon className="h-4 w-4" />
                    Start Election
                  </Button>
                )}
              </div>
            </div>
            
            {/* Election Status */}
            <div className="mb-8">
              <div className={`py-2 px-4 rounded-lg inline-flex items-center gap-2 text-white ${
                isElectionStarted ? 'bg-emerald-600' : 'bg-amber-600'
              }`}>
                {isElectionStarted ? (
                  <>
                    <PlayIcon className="h-4 w-4" />
                    <span>Election is in progress</span>
                  </>
                ) : (
                  <>
                    <SquareIcon className="h-4 w-4" />
                    <span>Election is not started</span>
                  </>
                )}
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                title="Total Voters" 
                value={voters.length} 
                icon={<UserIcon className="h-5 w-5" />}
                className="animate-fade-in delay-150"
                valueClassName="text-purple-500"
              />
              <DashboardCard 
                title="Total Votes Cast" 
                value={votes.length} 
                icon={<VoteIcon className="h-5 w-5" />}
                className="animate-fade-in delay-200"
                valueClassName="text-amber-500"
              />
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Votes by Party */}
              <div className="bg-card rounded-xl p-6 border border-border shadow-sm animate-fade-in delay-300">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <BarChart3Icon className="h-5 w-5 mr-2 text-primary" />
                  Votes by Party
                </h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        tick={{ fontSize: 12 }}
                        height={60}
                      />
                      <YAxis />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                        formatter={(value) => [`${value} votes`, 'Votes']}
                      />
                      <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Recent Activity */}
              <div className="bg-card rounded-xl p-6 border border-border shadow-sm animate-fade-in delay-400">
                <h2 className="text-xl font-semibold mb-4">Recent Voting Activity</h2>
                <div className="space-y-4">
                  {votes.length > 0 ? (
                    votes.slice(0, 5).map((vote) => {
                      const candidate = candidates.find(c => c.id === vote.candidateId);
                      const party = candidate ? getPartyById(candidate.partyId) : undefined;
                      const voter = voters.find(v => v.id === vote.voterId);
                      
                      return (
                        <div 
                          key={vote.id}
                          className="flex items-center p-3 rounded-lg bg-secondary/50"
                        >
                          <div className="mr-4 bg-primary/10 p-2 rounded-full text-primary">
                            <VoteIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {voter?.name || 'Unknown voter'} voted for {candidate?.name || 'Unknown candidate'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {party?.name || 'Unknown party'} • {new Date(vote.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted-foreground">No voting activity yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
