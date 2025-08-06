
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious,
  PaginationEllipsis
} from "@/components/ui/pagination";
import FadeIn from "@/components/animations/FadeIn";
import PageTransition from "@/components/animations/PageTransition";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string | null;
  author: string;
  published_at: string;
}

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("id, title, slug, excerpt, featured_image, author, published_at")
          .eq("is_published", true)
          .order("published_at", { ascending: false });

        if (error) throw error;
        setPosts(data || []);
      } catch (error) {
        console.error("Error fetching blog posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  const handlePageChange = (pageNumber: number) => setCurrentPage(pageNumber);

  // Generate pagination items with ellipsis for many pages
  const generatePaginationItems = () => {
    const maxPagesToShow = 5;
    const items = [];
    
    // Always show first page
    items.push(
      <PaginationItem key={1}>
        <PaginationLink 
          onClick={() => handlePageChange(1)}
          isActive={currentPage === 1}
          page={1}
        />
      </PaginationItem>
    );
    
    // Show ellipsis after first if not adjacent
    if (currentPage > 3) {
      items.push(
        <PaginationItem key="start-ellipsis">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Show pages around current page
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      // Skip if we already added first or last page separately
      if (i === 1 || i === totalPages) continue;
      
      items.push(
        <PaginationItem key={i}>
          <PaginationLink 
            onClick={() => handlePageChange(i)}
            isActive={currentPage === i}
            page={i}
          />
        </PaginationItem>
      );
    }
    
    // Show ellipsis before last if not adjacent
    if (currentPage < totalPages - 2) {
      items.push(
        <PaginationItem key="end-ellipsis">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }
    
    // Always show last page if there's more than one page
    if (totalPages > 1) {
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink 
            onClick={() => handlePageChange(totalPages)}
            isActive={currentPage === totalPages}
            page={totalPages}
          />
        </PaginationItem>
      );
    }
    
    return items;
  };

  return (
    <PageTransition>
      <Layout>
        <div className="bg-gray-50 py-24">
          <div className="container-custom">
            <FadeIn>
              <div className="max-w-3xl mx-auto text-center mb-16">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">Tech Link Blog</h1>
                <p className="text-xl text-slate-600">
                  Stay up to date with the latest insights, AI trends, and business automation strategies.
                </p>
              </div>
            </FadeIn>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(3)].map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <div className="h-48 bg-slate-200 rounded-t-lg"></div>
                    <CardHeader>
                      <div className="h-8 bg-slate-200 rounded w-3/4 mb-2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                      <div className="h-4 bg-slate-200 rounded w-5/6 mb-2"></div>
                      <div className="h-4 bg-slate-200 rounded w-4/6"></div>
                    </CardContent>
                    <CardFooter>
                      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <h3 className="text-2xl font-medium text-slate-700 mb-2">No blog posts yet</h3>
                <p className="text-slate-500">Check back soon for new content!</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {currentPosts.map((post) => (
                    <FadeIn key={post.id} delay={0.1}>
                      <Link to={`/blog/${post.slug}`}>
                        <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow duration-300">
                          {post.featured_image ? (
                            <div
                              className="h-48 bg-cover bg-center"
                              style={{ backgroundImage: `url(${post.featured_image})` }}
                            ></div>
                          ) : (
                            <div className="h-48 bg-gradient-to-r from-techlink-cyan to-techlink-blue"></div>
                          )}
                          <CardHeader>
                            <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-slate-600 line-clamp-3">{post.excerpt}</p>
                          </CardContent>
                          <CardFooter>
                            <p className="text-sm text-slate-500">
                              {new Date(post.published_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                          </CardFooter>
                        </Card>
                      </Link>
                    </FadeIn>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center mt-12">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => handlePageChange(currentPage - 1)} 
                            disabled={currentPage === 1}
                          />
                        </PaginationItem>
                        
                        {generatePaginationItems()}
                        
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => handlePageChange(currentPage + 1)} 
                            disabled={currentPage === totalPages}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
};

export default Blog;
