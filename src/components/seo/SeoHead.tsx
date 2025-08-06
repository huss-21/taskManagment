
import { Helmet } from 'react-helmet-async';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogUrl?: string;
  noIndex?: boolean;
}

export const SeoHead = ({
  title = 'Tech Link - IT Solutions and Business Automation',
  description = 'Tech Link provides IT solutions, business automation, and consulting services to help businesses grow and thrive in a digital world.',
  keywords = 'Tech Link, IT solutions, business automation, consulting, technology',
  ogImage = '/TechLinkLogo.svg',
  ogUrl,
  noIndex = false
}: SeoHeadProps) => {
  const siteUrl = 'https://yourdomain.com';
  const finalOgUrl = ogUrl ? `${siteUrl}${ogUrl}` : siteUrl;
  
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={finalOgUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${siteUrl}${ogImage}`} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={finalOgUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${siteUrl}${ogImage}`} />
      
      <link rel="canonical" href={finalOgUrl} />
    </Helmet>
  );
};
