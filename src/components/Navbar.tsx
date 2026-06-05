import { Link, useLocation } from "react-router-dom";

export const Navbar = () => {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-secondary";
  };

  return (
    <nav className="w-full bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Xeno Agent
              </span>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-4 items-center">
              <Link to="/" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/')}`}>
                Dashboard
              </Link>
              <Link to="/customers" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/customers')}`}>
                Customers
              </Link>
              <Link to="/campaigns" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/campaigns')}`}>
                Campaigns
              </Link>
              <Link to="/agent" className={`px-3 py-2 rounded-md text-sm transition-colors ${isActive('/agent')}`}>
                Agent Log
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
