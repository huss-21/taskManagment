
import Layout from "@/components/layout/Layout";
import PageTransition from "@/components/animations/PageTransition";
import FadeIn from "@/components/animations/FadeIn";

const TermsOfService = () => {
  return (
    <PageTransition>
      <Layout>
        <div className="bg-white py-16 md:py-24">
          <div className="container-custom">
            <FadeIn>
              <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
                
                <div className="prose prose-lg max-w-none">
                  <p>
                    These Terms of Service ("Terms") govern your access to and use of Tech Link's website, products, and services ("Services"). Please read these Terms carefully, and contact us if you have any questions.
                  </p>
                  
                  <h2>1. Acceptance of Terms</h2>
                  <p>
                    By accessing or using our Services, you agree to be bound by these Terms and our Privacy Policy. If you are using our Services on behalf of an organization, you are agreeing to these Terms on behalf of that organization.
                  </p>
                  
                  <h2>2. Description of Services</h2>
                  <p>
                    TechLink provides AI-powered workflow automation solutions for businesses. Our Services include software tools, consulting, and support designed to help organizations optimize their operations and processes.
                  </p>
                  
                  <h2>3. User Accounts</h2>
                  <p>
                    When you create an account with us, you must provide accurate and complete information. You are responsible for safeguarding your account, and you agree to notify us immediately of any unauthorized use of your account.
                  </p>
                  
                  <h2>4. Privacy and Data Protection</h2>
                  <p>
                    Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your personal information. By using our Services, you agree to our collection and use of information as described in our Privacy Policy.
                  </p>
                  
                  <h2>5. Intellectual Property Rights</h2>
                  <p>
                    The Services and their content, features, and functionality are owned by TechLink and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
                  </p>
                  
                  <h2>6. User Content</h2>
                  <p>
                    You retain ownership of any content you submit, post, or display on or through the Services. By submitting content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, adapt, publish, and display such content.
                  </p>
                  
                  <h2>7. Prohibited Uses</h2>
                  <p>
                    You may not use our Services for any illegal or unauthorized purpose. You agree not to access or use the Services in any manner that could damage, disable, overburden, or impair our servers or networks.
                  </p>
                  
                  <h2>8. Termination</h2>
                  <p>
                    We reserve the right to terminate or suspend your account and access to the Services at our sole discretion, without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.
                  </p>
                  
                  <h2>9. Disclaimer of Warranties</h2>
                  <p>
                    THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
                  </p>
                  
                  <h2>10. Limitation of Liability</h2>
                  <p>
                    IN NO EVENT SHALL TECHLINK BE LIABLE FOR ANY SPECIAL, INDIRECT, CONSEQUENTIAL, OR INCIDENTAL DAMAGES ARISING OUT OF OR IN CONNECTION WITH THESE TERMS OR THE SERVICES.
                  </p>
                  
                  <h2>11. Changes to Terms</h2>
                  <p>
                    We may modify these Terms at any time. If we make material changes to these Terms, we will notify you by email or by posting a notice on our website. Your continued use of the Services after any such changes constitutes your acceptance of the new Terms.
                  </p>
                  
                  <h2>12. Governing Law</h2>
                  <p>
                    These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which Tech Link is established, without regard to its conflict of law provisions.
                  </p>
                  
                  <h2>13. Contact Information</h2>
                  <p>
                    If you have any questions about these Terms, please contact us at info@techxlink.com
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

export default TermsOfService;
