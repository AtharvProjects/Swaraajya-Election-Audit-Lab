
import { Shield, Database, Repeat, Vote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const BlockchainIntegrationSection = () => {
  return (
    <section className="py-16 px-6 bg-gradient-to-r from-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Secure Digital Voting</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            BlockVote provides a secure, transparent, and easy-to-use platform for conducting elections.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Vote className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Digital Voting</h3>
            <p className="text-muted-foreground">Convenient and accessible voting from anywhere at any time.</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Secure System</h3>
            <p className="text-muted-foreground">Advanced security measures protect the integrity of every vote.</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Database className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Reliable Storage</h3>
            <p className="text-muted-foreground">All data is stored securely and backed up regularly.</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Repeat className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Transparent Process</h3>
            <p className="text-muted-foreground">Clear voting procedures and results that everyone can trust.</p>
          </div>
        </div>
        
        <div className="text-center">
          <Link to="/cast-vote">
            <Button size="lg" className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
              Start Voting Now
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BlockchainIntegrationSection;
