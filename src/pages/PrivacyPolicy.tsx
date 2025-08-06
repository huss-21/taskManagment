
import Layout from "@/components/layout/Layout";
import PageTransition from "@/components/animations/PageTransition";
import FadeIn from "@/components/animations/FadeIn";

const PrivacyPolicy = () => {
  return (
    <PageTransition>
      <Layout>
        <div className="bg-white py-16 md:py-24">
          <div className="container-custom">
            <FadeIn>
              <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
                
                <div className="prose prose-lg max-w-none">
                  <p>
                    At Tech Link, we value your privacy and are committed to protecting your data. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website or use our services.
                  </p>
                  
                  <h2>1. Information We Collect</h2>
                  <p>
                    We may collect personal identification information (such as name, email address, phone number) and non-personal identification information (browser name, device type) when you interact with our website.
                  </p>
                  
                  <h2>2. How We Use Your Information</h2>
                  <p>We use the information we collect to:</p>
                  <ul>
                    <li>Provide, operate, and maintain our services</li>
                    <li>Improve and personalize your experience</li>
                    <li>Understand how you use our website</li>
                    <li>Develop new products, services, and features</li>
                    <li>Communicate with you about our services, updates, and other information</li>
                    <li>Process transactions and send related information</li>
                  </ul>
                  
                  <h2>3. Cookies and Tracking Technologies</h2>
                  <p>
                    We use cookies and similar tracking technologies to track activity on our website and hold certain information. Cookies are files with a small amount of data that may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our service.
                  </p>
                  <p>
                    For more information on how we use cookies, please visit our <a href="/cookies" className="text-techlink-cyan hover:underline">Cookie Policy</a>.
                  </p>
                  
                  <h2>4. Data Security</h2>
                  <p>
                    We implement appropriate security measures to protect your personal information. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
                  </p>
                  
                  <h2>5. Third-Party Services</h2>
                  <p>
                    We may employ third-party companies and individuals to facilitate our service, provide the service on our behalf, perform service-related operations, or assist us in analyzing how our service is used. These third parties have access to your personal information only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
                  </p>
                  
                  <h2>6. Changes to This Privacy Policy</h2>
                  <p>
                    We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
                  </p>
                  
                  <h2>7. Your Rights</h2>
                  <p>
                    Depending on your location, you may have certain rights regarding your personal information, such as the right to access, correct, delete, or restrict the processing of your personal information.
                  </p>
                  
                  <h2>8. Contact Us</h2>
                  <p>
                    If you have any questions about this Privacy Policy, please contact us at info@techxlink.com
                  </p>
                  
                  <p className="text-sm text-slate-500 mt-12">
                    Last updated: {new Date().toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
};

export default PrivacyPolicy;
