import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Send, Download, BarChart3 } from 'lucide-react';

const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-gray-800">
          3GoodWords
        </Link>
        
        <div className="flex space-x-2">
          <Button
            asChild
            variant={isActive('/') ? 'default' : 'ghost'}
            size="sm"
          >
            <Link to="/">
              <Send className="w-4 h-4 mr-2" />
              Send
            </Link>
          </Button>
          
          <Button
            asChild
            variant={isActive('/redeem') ? 'default' : 'ghost'}
            size="sm"
          >
            <Link to="/redeem">
              <Download className="w-4 h-4 mr-2" />
              Redeem
            </Link>
          </Button>
          
          <Button
            asChild
            variant={isActive('/admin') ? 'default' : 'ghost'}
            size="sm"
          >
            <Link to="/admin">
              <BarChart3 className="w-4 h-4 mr-2" />
              Admin
            </Link>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

