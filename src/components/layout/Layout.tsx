
import React, { ReactNode, useEffect, memo } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import CookieConsent from '../cookies/CookieConsent';

interface LayoutProps {
  children: ReactNode;
}

const LayoutContent = memo(({ children }: LayoutProps) => {
  // Force light mode for public website
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pt-20">
        {children}
      </main>
      <Footer />
      <CookieConsent />
    </div>
  );
});

LayoutContent.displayName = 'LayoutContent';

const Layout = ({ children }: LayoutProps) => {
  return <LayoutContent>{children}</LayoutContent>;
};

export default Layout;
