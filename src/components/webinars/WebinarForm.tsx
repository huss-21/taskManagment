
import { useState } from 'react';
import { useSupabase } from '@/hooks/useSupabase';
import Button from '@/components/ui/button';

interface WebinarFormProps {
  webinarId: string;
  webinarTitle: string;
}

const WebinarForm = ({ webinarId, webinarTitle }: WebinarFormProps) => {
  const { isLoading, registerForWebinar } = useSupabase();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    jobTitle: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await registerForWebinar({
      ...formData,
      webinarId,
      webinarTitle,
      registrationDate: new Date().toISOString()
    });
    
    if (result.success) {
      setSubmitted(true);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        company: '',
        jobTitle: ''
      });
    }
  };

  return (
    <div className="glass rounded-xl p-6 md:p-8">
      {submitted ? (
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">Registration Successful!</h3>
          <p className="text-slate-600 mb-4">
            You've successfully registered for "{webinarTitle}". Check your email for confirmation details.
          </p>
          <Button onClick={() => setSubmitted(false)}>Register for Another Webinar</Button>
        </div>
      ) : (
        <>
          <h3 className="text-xl font-semibold mb-4">Register for This Webinar</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-1">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-1">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1">
                Company
              </label>
              <input
                id="company"
                name="company"
                type="text"
                value={formData.company}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-700 mb-1">
                Job Title
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                value={formData.jobTitle}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
              />
            </div>
            
            <div className="pt-2">
              <Button type="submit" isLoading={isLoading} className="w-full">
                Register Now
              </Button>
            </div>
            
            <p className="text-xs text-slate-500 text-center mt-4">
              By registering, you agree to our Terms of Service and Privacy Policy.
              We'll send you email communications about this and similar webinars.
            </p>
          </form>
        </>
      )}
    </div>
  );
};

export default WebinarForm;
