
import { Box } from 'lucide-react';

const Footer = () => {
  return (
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
  );
};

export default Footer;
