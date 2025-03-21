import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Box, ShieldCheckIcon, LockIcon, LineChart, Github, Linkedin, Twitter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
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
                <Box className="h-4 w-4 mr-2" />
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
              <Link to="/voter-login">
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
              <Link to="/voter-login">
                <Button size="lg" variant="outline" className="bg-transparent border-white w-full sm:w-auto">
                  Login as Voter
                </Button>
              </Link>
            </div>
          </div>
        </section>
        
        {/* Our Founders Section */}
        <section className="py-20 px-6 relative bg-secondary/40">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Our Founders</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                {
                  role: "Lead Developer",
                  description: "Pioneering the future of democratic systems through blockchain technology and secure voting solutions.",
                  image: "/lovable-uploads/54713232-7bb0-46e0-9717-f1ac96f21b46.png", 
                  index: 0,
                  bgPosition: "0% 0%"
                },
                {
                  role: "Founder",
                  description: "With a passion for transparency and innovation, committed to revolutionizing the way we vote.",
                  image: "/lovable-uploads/54713232-7bb0-46e0-9717-f1ac96f21b46.png",
                  index: 1,
                  bgPosition: "33.33% 0%"
                },
                {
                  role: "Technical Lead",
                  description: "Driving technical excellence and innovation in blockchain-based voting systems.",
                  image: "/lovable-uploads/54713232-7bb0-46e0-9717-f1ac96f21b46.png",
                  index: 2,
                  bgPosition: "66.66% 0%"
                },
                {
                  role: "Security Lead",
                  description: "Ensuring robust security protocols and protecting the integrity of every vote cast.",
                  image: "/lovable-uploads/54713232-7bb0-46e0-9717-f1ac96f21b46.png",
                  index: 3,
                  bgPosition: "100% 0%"
                }
              ].map((founder, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center text-center"
                >
                  <Avatar className="mb-4 w-[200px] h-[200px] border-4 border-white shadow-lg">
                    <AvatarImage 
                      src={founder.image} 
                      alt={founder.role}
                      className="object-cover rounded-full w-full h-full"
                      style={{
                        objectPosition: founder.bgPosition,
                        objectFit: "cover"
                      }}
                    />
                    <AvatarFallback className="rounded-full">{founder.role[0]}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-semibold mb-2">{founder.role}</h3>
                  <div className="w-12 h-1 bg-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">{founder.description}</p>
                </motion.div>
              ))}
            </div>
            
            <div className="flex justify-center mt-12 space-x-6">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-primary rounded-full text-primary-foreground hover:bg-primary/90 transition-all">
                <Linkedin size={24} />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-primary rounded-full text-primary-foreground hover:bg-primary/90 transition-all">
                <Github size={24} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-primary rounded-full text-primary-foreground hover:bg-primary/90 transition-all">
                <Twitter size={24} />
              </a>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="py-10 px-6 bg-card border-t">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Box className="h-5 w-5 text-primary" />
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
