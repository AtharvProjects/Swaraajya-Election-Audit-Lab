
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import VoteIcon from '@/components/icons/VoteIcon';

const HeroSection = () => {
  const { candidates, votes } = useVoting();
  
  return (
    <section className="py-12 md:py-20 px-6 relative">
      <div className="max-w-7xl mx-auto flex flex-col-reverse md:flex-row md:items-center">
        <div className="w-full md:w-1/2 space-y-6 pt-10 md:pt-0">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Secure E-Voting<br />
            <span className="text-blue-500">Powered by Blockchain</span>
          </h1>
          
          <p className="text-gray-600 max-w-xl">
            Vote securely and transparently with our blockchain-based voting system. 
            Every vote is encrypted, immutable, and verifiable.
          </p>
          
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
            <Link to="/admin-login">
              <Button variant="default" size="lg" className="w-full sm:w-auto flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                Login as Admin
              </Button>
            </Link>
            <Link to="/voter-login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto flex items-center gap-2">
                <VoteIcon className="h-4 w-4" />
                Login as Voter
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="w-full md:w-1/2 flex justify-center">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-blue-50 p-4 rounded-lg flex flex-col items-center justify-center">
                <div className="text-blue-500 p-2 rounded-full bg-blue-100 mb-4">
                  <UserIcon className="h-8 w-8" />
                </div>
                <h3 className="text-4xl font-bold text-center">{candidates.length}</h3>
                <p className="text-sm text-gray-600 text-center">Candidates</p>
              </Card>
              
              <Card className="bg-blue-50 p-4 rounded-lg flex flex-col items-center justify-center">
                <div className="text-blue-500 p-2 rounded-full bg-blue-100 mb-4">
                  <VoteIcon className="h-8 w-8" />
                </div>
                <h3 className="text-4xl font-bold text-center">{votes.length}</h3>
                <p className="text-sm text-gray-600 text-center">Votes Cast</p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
