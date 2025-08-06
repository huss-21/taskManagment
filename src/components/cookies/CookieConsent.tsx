
import { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import Button from "@/components/ui/button"; // Fixed casing to lowercase
import { Link } from 'react-router-dom';

const CookieConsent = () => {
  const [showConsent, setShowConsent] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);

  useEffect(() => {
    // Check if the user has already consented
    const consent = localStorage.getItem('cookieConsent');
    if (consent === 'true') {
      setHasConsented(true);
    } else {
      setShowConsent(true);
    }
  }, []);

  const handleAccept = () => {
    // Set consent to true in local storage
    localStorage.setItem('cookieConsent', 'true');
    setHasConsented(true);
    setShowConsent(false);
  };

  const handleDecline = () => {
    // Optionally handle decline (e.g., disable certain features)
    // For this example, we'll just set consent to false and hide the message
    localStorage.setItem('cookieConsent', 'false');
    setHasConsented(false);
    setShowConsent(false);
  };

  if (hasConsented) {
    return null;
  }

  return (
    <Dialog open={showConsent} onOpenChange={setShowConsent}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Cookie Consent</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <p>
            We use cookies to improve your experience on our site. By using our site, you agree to our use of cookies.
            <Link to="/privacy-policy" className="underline text-blue-500">Learn more</Link>
          </p>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleDecline} variant="secondary">Decline</Button>
          <Button type="submit" onClick={handleAccept}>Accept</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CookieConsent;
