
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Facebook, Instagram, Linkedin, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('blog_subscriptions')
        .insert([{ email }]);
        
      if (error) {
        if (error.code === '23505') { // Unique violation
          toast.info('You are already subscribed to our blog!');
        } else {
          throw error;
        }
      } else {
        toast.success('You have been subscribed to our blog!');
        setEmail('');
      }
    } catch (error) {
      console.error('Error subscribing to blog:', error);
      toast.error('Failed to subscribe. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-slate-50 pt-16 pb-8 border-t border-slate-200">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <Link to="/" className="inline-block mb-4">
              <img 
                src="/TechLinkLogo.svg" 
                alt="Tech Link Logo" 
                className="h-10 w-auto"
                onError={(e) => {
                  // Fallback if the main logo fails to load
                  const target = e.target as HTMLImageElement;
                  target.onerror = null; // Prevent infinite loop
                  target.src = "/tech-link-logo-fallback.svg";
                }}
              />
            </Link>
            <p className="text-slate-600 mb-6">
              Automating workflows for the future of business. Powered by AI, built for humans.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.facebook.com/share/1NU6ZmTm1h/?mibextid=wwXIfr" className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 hover:text-techlink-cyan hover:border-techlink-cyan transition-colors duration-300">
                <Facebook size={18} />
              </a>
              <a href="https://x.com/techxlink" className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 hover:text-techlink-cyan hover:border-techlink-cyan transition-colors duration-300">
                <X size={18} />
              </a>
              <a href="https://www.instagram.com/techxlink?igsh=eGFmd3I4NmR1bHFl&utm_source=qr" className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 hover:text-techlink-cyan hover:border-techlink-cyan transition-colors duration-300">
                <Instagram size={18} />
              </a>
              <a href="https://www.linkedin.com/company/techxlink/" className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 hover:text-techlink-cyan hover:border-techlink-cyan transition-colors duration-300">
                <Linkedin size={18} />
              </a>
              <a href="https://www.tiktok.com/@techxlink?_t=ZS-8y9I2yKz3mH&_r=1" className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 hover:text-techlink-cyan hover:border-techlink-cyan transition-colors duration-300">
                {/* TikTok logo as SVG */}
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="18" 
                  height="18" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                  className="lucide lucide-tiktok"
                >
                  <path d="M9 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"></path>
                  <path d="M15 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"></path>
                  <path d="M15 8v8a4 4 0 0 1-4 4"></path>
                  <line x1="15" y1="4" x2="15" y2="12"></line>
                </svg>
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">About Us</Link></li>
              <li><Link to="/why-work-with-us" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Why Work With Us</Link></li>
              <li><Link to="/careers" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Careers</Link></li>
              <li><Link to="/blog" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Blog</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Legal</h3>
            <ul className="space-y-3">
              <li><Link to="/privacy-policy" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Terms of Service</Link></li>
              <li><Link to="/cookies" className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300">Cookies</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Subscribe</h3>
            <p className="text-slate-600 mb-4">Stay up to date with our latest news and updates.</p>
            <form className="flex" onSubmit={handleSubscribe}>
              <input 
                type="email" 
                placeholder="Your email address" 
                className="flex-1 px-4 py-2 rounded-l-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
              <button 
                type="submit" 
                className="bg-techlink-blue text-white px-4 py-2 rounded-r-lg hover:bg-opacity-90 transition-colors duration-300 flex items-center justify-center disabled:opacity-70"
                disabled={isSubmitting}
              >
                <ArrowRight size={20} />
              </button>
            </form>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Tech Link. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
