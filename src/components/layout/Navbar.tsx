
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useWebsiteTheme } from '../theme/WebsiteThemeProvider';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  const { theme } = useWebsiteTheme();

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    console.log('Current route:', location.pathname);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Webinars', path: '/webinars' },
    { name: 'About Us', path: '/about' },
    { name: 'Learn', path: '/academy' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'py-3 glass shadow-lg' : 'py-5 bg-transparent'
      )}
    >
      <div className="container-custom">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2" onClick={closeMenu}>
            <img 
              src="/TechLinkLogo.svg"
              alt="Tech Link Logo" 
              className="h-10 w-auto"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = "/tech-link-logo-fallback.svg";
              }}
            />
          </Link>

          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  'nav-link',
                  location.pathname === link.path && 'active'
                )}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/booking"
              className="ml-3 px-5 py-2 rounded-lg bg-techlink-cyan text-white font-medium transition-all duration-300 hover:shadow-button hover:bg-opacity-90"
            >
              Book a Call
            </Link>
          </nav>

          <button 
            className="md:hidden" 
            onClick={toggleMenu} 
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>

        {isMobile && (
          <div
            className={cn(
              'md:hidden fixed inset-0 z-50 bg-background transition-all duration-300',
              isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
            )}
          >
            <div className="flex flex-col h-full">
              <div className="flex justify-between items-center p-5 border-b">
                <Link to="/" className="flex items-center space-x-2" onClick={closeMenu}>
                  <img 
                    src="/TechLinkLogo.svg"
                    alt="Tech Link Logo" 
                    className="h-10 w-auto"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = "/tech-link-logo-fallback.svg";
                    }}
                  />
                </Link>
                <button 
                  onClick={closeMenu} 
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6 text-foreground" />
                </button>
              </div>
              
              <nav className="flex flex-col space-y-6 p-6 pt-8 overflow-y-auto flex-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={cn(
                      'text-lg font-medium',
                      location.pathname === link.path ? 'text-techlink-cyan' : 'text-foreground'
                    )}
                    onClick={closeMenu}
                  >
                    {link.name}
                  </Link>
                ))}
                <Link
                  to="/booking"
                  className="w-full px-5 py-3 rounded-lg bg-techlink-cyan text-white font-medium text-center transition-all duration-300"
                  onClick={closeMenu}
                >
                  Book a Call
                </Link>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
