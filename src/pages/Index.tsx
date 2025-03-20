
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CubeIcon as CubeSvg, ShieldCheckIcon, LockIcon, LineChart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';

const Index = () => {
  const [scrollY, setScrollY] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-secondary/30">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 md:py-32 px-6 relative overflow-hidden">
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6"
            >
              <span className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-full bg-primary/10 text-primary mb-4">
                <CubeSvg className="h-4 w-4 mr-2" />
                Blockchain Powered
              </span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-6xl font-bold tracking-tight mb-6"
            >
              Secure E-Voting System
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            >
              Vote securely and transparently with our blockchain-based voting system.
              Every vote is encrypted, immutable, and verifiable.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/admin-dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  Login as Admin
                </Button>
              </Link>
              <Link to="/voter-dashboard">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Login as Voter
                </Button>
              </Link>
            </motion.div>
          </div>
          
          {/* Background elements */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <div className="absolute -top-[30%] -right-[10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-[30%] -left-[10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
          </div>
        </section>
        
        {/* Features Section */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Key Features</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our platform is built on cutting-edge blockchain technology, ensuring security, 
                transparency, and trust in the electoral process.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <ShieldCheckIcon className="h-8 w-8 text-primary" />,
                  title: "Secure Voting",
                  description: "Every vote is encrypted and stored securely on the blockchain."
                },
                {
                  icon: <LockIcon className="h-8 w-8 text-primary" />,
                  title: "Immutable Records",
                  description: "Once cast, votes cannot be altered or tampered with."
                },
                {
                  icon: <LineChart className="h-8 w-8 text-primary" />,
                  title: "Real-time Results",
                  description: "View election results as they happen with full transparency."
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-card rounded-xl p-6 border border-border shadow-sm card-hover"
                >
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-20 px-6 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight mb-6">
              Ready to experience the future of voting?
            </h2>
            <p className="text-lg opacity-90 mb-8">
              Join our secure platform and participate in elections with confidence.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/admin-dashboard">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  Login as Admin
                </Button>
              </Link>
              <Link to="/voter-dashboard">
                <Button size="lg" variant="outline" className="bg-transparent border-white w-full sm:w-auto">
                  Login as Voter
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="py-10 px-6 bg-card border-t">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <CubeSvg className="h-5 w-5 text-primary" />
            <span className="font-semibold">BlockVote</span>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} BlockVote. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
