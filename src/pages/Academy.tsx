
import { useState } from 'react';
import PageTransition from '@/components/animations/PageTransition';
import FadeIn from '@/components/animations/FadeIn';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CustomButton from '@/components/ui/CustomButton';
import { BookOpen, Clock, Star, Users, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Use the database type directly from Supabase
type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  price: number;
  image_url?: string;
  rating: number;
  students_count: number;
  created_at: string;
};

const Academy = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Course[];
    },
  });

  const categories = ['all', 'AI & Machine Learning', 'Web Development', 'Data Science', 'Automation', 'Business Intelligence'];
  const levels = ['all', 'beginner', 'intermediate', 'advanced'];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || course.level === selectedLevel;
    
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const formatPrice = (price: number) => {
    return price === 0 ? 'Free' : `$${price}`;
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-grow pt-20">
          {/* Hero Section */}
          <section className="py-20 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <FadeIn direction="up">
                <div className="text-center max-w-4xl mx-auto">
                  <h1 className="text-4xl md:text-6xl font-bold mb-6">
                    Tech Link Academy
                  </h1>
                  <p className="text-xl md:text-2xl text-white/90 mb-8">
                    Master the latest technologies with expert-led courses designed for professionals
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <CustomButton to="#courses" className="bg-white text-techlink-blue hover:bg-white/90" size="lg">
                      Browse Courses
                    </CustomButton>
                    <CustomButton href="#" variant="outline" className="border-white text-white hover:bg-white/10" size="lg">
                      Start Free Trial
                    </CustomButton>
                  </div>
                </div>
              </FadeIn>
            </div>
          </section>

          {/* Search and Filters */}
          <section className="py-12 bg-slate-50">
            <div className="container-custom">
              <div className="max-w-4xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-4 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search courses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category === 'all' ? 'All Categories' : category}
                        </option>
                      ))}
                    </select>
                    
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-techlink-cyan focus:border-transparent"
                    >
                      {levels.map(level => (
                        <option key={level} value={level}>
                          {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Courses Section */}
          <section id="courses" className="py-16">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="section-title">Available Courses</h2>
                <p className="section-subtitle">
                  Choose from our comprehensive catalog of technology courses
                </p>
              </FadeIn>

              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-techlink-cyan"></div>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <p className="text-red-600 mb-4">Error loading courses. Please try again later.</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No courses found</h3>
                  <p className="text-gray-500">
                    {courses.length === 0 
                      ? "We're working on adding amazing courses. Check back soon!" 
                      : "Try adjusting your search filters to find what you're looking for."
                    }
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                  {filteredCourses.map((course, index) => (
                    <FadeIn key={course.id} delay={100 * index} direction="up">
                      <div className="glass rounded-xl overflow-hidden h-full flex flex-col card-hover">
                        {course.image_url && (
                          <img 
                            src={course.image_url} 
                            alt={course.title}
                            className="w-full h-48 object-cover"
                          />
                        )}
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="flex items-center justify-between mb-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(course.level)}`}>
                              {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                            </span>
                            <span className="text-lg font-bold text-techlink-cyan">
                              {formatPrice(course.price)}
                            </span>
                          </div>
                          
                          <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
                          <p className="text-gray-600 mb-4 flex-1">{course.description}</p>
                          
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center text-sm text-gray-500">
                              <Users className="w-4 h-4 mr-2" />
                              <span>{course.instructor}</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <Clock className="w-4 h-4 mr-2" />
                              <span>{course.duration}</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <Star className="w-4 h-4 mr-2 text-yellow-500" />
                              <span>{course.rating}/5 ({course.students_count} students)</span>
                            </div>
                          </div>
                          
                          <CustomButton className="w-full">
                            Enroll Now
                          </CustomButton>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-16 bg-slate-50">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Ready to Start Learning?
                  </h2>
                  <p className="text-xl text-gray-600 mb-8">
                    Join thousands of professionals advancing their careers with Tech Link Academy
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <CustomButton size="lg">
                      Start Your Journey
                    </CustomButton>
                    <CustomButton to="/booking" variant="outline" size="lg">
                      Get Personal Guidance
                    </CustomButton>
                  </div>
                </FadeIn>
              </div>
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Academy;
