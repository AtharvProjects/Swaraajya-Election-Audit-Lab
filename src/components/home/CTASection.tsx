
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const CTASection = () => {
  return (
    <section className="py-20 px-6 bg-primary text-primary-foreground relative">
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-3xl font-bold tracking-tight mb-6">
          Ready to experience the future of voting?
        </h2>
        <p className="text-lg opacity-90 mb-8">
          Join our secure platform and participate in elections with confidence.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/admin-login">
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
      
      {/* Animated background for CTA */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-primary">
          <div className="absolute top-0 left-0 w-full h-full opacity-20">
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-rotate-slow">
              {[...Array(20)].map((_, i) => (
                <div 
                  key={i} 
                  className="absolute rounded-full bg-white/10"
                  style={{
                    width: `${Math.random() * 40 + 10}px`,
                    height: `${Math.random() * 40 + 10}px`,
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${Math.random() * 10 + 10}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
