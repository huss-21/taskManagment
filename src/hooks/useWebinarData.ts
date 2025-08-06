
import { useMemo } from 'react';

export const useWebinarData = () => {
  const upcomingWebinars = useMemo(() => [
    {
      id: 'webinar-1',
      title: 'AI Automation: The Future of Business Operations',
      date: 'June 15, 2023',
      time: '2:00 PM EST',
      duration: '60 min',
      presenter: 'Dr. Sarah Johnson, AI Research Lead',
      attendees: '450+ registered',
      description: 'Discover how AI automation is revolutionizing business operations across industries. Learn about the latest technologies and how to implement them in your organization.',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      tags: ['AI', 'Automation', 'Innovation']
    },
    {
      id: 'webinar-2',
      title: 'Maximizing ROI with Workflow Automation',
      date: 'June 22, 2023',
      time: '1:00 PM EST',
      duration: '45 min',
      presenter: 'Michael Chen, Director of Product Strategy',
      attendees: '320+ registered',
      description: 'Learn how to measure and maximize the return on investment from your automation initiatives. This webinar covers key metrics, common pitfalls, and best practices.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1115&q=80',
      tags: ['ROI', 'Metrics', 'Strategy']
    },
    {
      id: 'webinar-3',
      title: 'Building Intelligent Chatbots for Customer Service',
      date: 'July 5, 2023',
      time: '11:00 AM EST',
      duration: '50 min',
      presenter: 'Emily Rodriguez, AI Solutions Architect',
      attendees: '280+ registered',
      description: 'Explore the latest techniques for building intelligent chatbots that deliver exceptional customer experiences. From natural language processing to integrations with backend systems.',
      image: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1169&q=80',
      tags: ['Chatbots', 'Customer Service', 'NLP']
    }
  ], []);

  const pastWebinars = useMemo(() => [
    {
      id: 'past-1',
      title: 'Automating HR Processes: A Case Study',
      date: 'May 10, 2023',
      time: '1:00 PM EST',
      presenter: 'David Wilson, HR Technology Director',
      description: 'A detailed look at how leading organizations are using automation to streamline HR processes, from onboarding to performance management.',
      recordingUrl: '#',
      slidesUrl: '#'
    },
    {
      id: 'past-2',
      title: 'The Future of AI in Supply Chain Management',
      date: 'April 27, 2023',
      time: '2:00 PM EST',
      presenter: 'Olivia Park, Supply Chain Innovation Lead',
      description: 'Discover how AI and automation are transforming supply chain management, improving forecasting, and reducing costs.',
      recordingUrl: '#',
      slidesUrl: '#'
    },
    {
      id: 'past-3',
      title: 'Implementing Robotic Process Automation',
      date: 'April 12, 2023',
      time: '11:00 AM EST',
      presenter: 'Thomas Lee, RPA Implementation Specialist',
      description: 'A practical guide to implementing RPA in your organization, from selecting the right processes to measuring success.',
      recordingUrl: '#',
      slidesUrl: '#'
    }
  ], []);

  return { upcomingWebinars, pastWebinars };
};
