
import Layout from "@/components/layout/Layout";
import PageTransition from "@/components/animations/PageTransition";
import FadeIn from "@/components/animations/FadeIn";

const Cookies = () => {
  return (
    <PageTransition>
      <Layout>
        <div className="bg-white py-16 md:py-24">
          <div className="container-custom">
            <FadeIn>
              <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-8">Cookie Policy</h1>
                
                <div className="prose prose-lg max-w-none">
                  <p>
                    This Cookie Policy explains how TechLink ("we", "us", and "our") uses cookies and similar technologies to recognize you when you visit our website. It explains what these technologies are and why we use them, as well as your rights to control our use of them.
                  </p>
                  
                  <h2>1. What Are Cookies?</h2>
                  <p>
                    Cookies are small data files that are placed on your computer or mobile device when you visit a website. Cookies are widely used by website owners to make their websites work efficiently and provide analytical information.
                  </p>
                  <p>
                    Cookies set by the website owner (in this case, TechLink) are called "first-party cookies". Cookies set by parties other than the website owner are called "third-party cookies". Third-party cookies enable third-party features or functionality to be provided on or through the website (e.g., advertising, interactive content, and analytics).
                  </p>
                  
                  <h2>2. Types of Cookies We Use</h2>
                  <h3>Essential Cookies</h3>
                  <p>
                    These cookies are necessary for the website to function properly and cannot be switched off in our systems. They are usually only set in response to actions made by you which amount to a request for services, such as setting your privacy preferences, logging in, or filling in forms.
                  </p>
                  
                  <h3>Performance and Analytics Cookies</h3>
                  <p>
                    These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular and see how visitors move around the site.
                  </p>
                  
                  <h3>Functional Cookies</h3>
                  <p>
                    These cookies enable the website to provide enhanced functionality and personalization. They may be set by us or by third-party providers whose services we have added to our pages.
                  </p>
                  
                  <h3>Targeting Cookies</h3>
                  <p>
                    These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant advertisements on other sites.
                  </p>
                  
                  <h2>3. How Can You Control Cookies?</h2>
                  <p>
                    When you first visit our website, you will be presented with a cookie banner that allows you to accept all cookies, decline all non-essential cookies, or customize your preferences. You can change your preferences at any time by clicking on the "Cookie Settings" link in the footer of our website.
                  </p>
                  <p>
                    You can also control cookies through your browser settings. Most browsers allow you to refuse to accept cookies and to delete cookies. The methods for doing so vary from browser to browser, so please refer to your browser's help documentation for more information.
                  </p>
                  
                  <h2>4. Updates to This Cookie Policy</h2>
                  <p>
                    We may update this Cookie Policy from time to time to reflect changes in technology, regulatory requirements, or other factors. We encourage you to periodically review this page for the latest information on our cookie practices.
                  </p>
                  
                  <h2>5. Contact Us</h2>
                  <p>
                    If you have any questions about our use of cookies or this Cookie Policy, please contact us at cookies@techlink.ai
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

export default Cookies;
