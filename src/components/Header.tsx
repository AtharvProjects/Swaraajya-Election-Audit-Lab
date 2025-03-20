
import { Link } from 'react-router-dom';
import { CubeIcon as CubeSvg, UserIcon, LogOutIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useLocation } from 'react-router-dom';

interface HeaderProps {
  isAdmin?: boolean;
}

const Header = ({ isAdmin = false }: HeaderProps) => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  
  const handleLogout = () => {
    // In a real app, this would handle logout logic
    window.location.href = '/';
  };

  return (
    <header className={cn(
      "w-full px-6 py-4 flex items-center justify-between transition-all duration-300",
      isHomePage ? "bg-transparent" : "bg-card/80 backdrop-blur-md border-b"
    )}>
      <Link to="/" className="flex items-center space-x-2 group">
        <CubeSvg className="h-6 w-6 text-primary group-hover:animate-float transition-all" />
        <span className="font-bold text-xl tracking-tight">BlockVote</span>
      </Link>
      
      <div className="flex items-center space-x-4">
        {!isHomePage && (
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={handleLogout}
          >
            <LogOutIcon className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        )}
        
        {isHomePage && (
          <div className="flex items-center space-x-2">
            <Link to="/admin-dashboard">
              <Button variant="ghost" className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                <span>Admin</span>
              </Button>
            </Link>
            <Link to="/voter-dashboard">
              <Button variant="default" className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                <span>Voter</span>
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
