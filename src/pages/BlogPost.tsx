
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { ArrowLeft } from "lucide-react";
import PageTransition from "@/components/animations/PageTransition";
import FadeIn from "@/components/animations/FadeIn";
import ReactMarkdown from "react-markdown";

interface BlogPost {
  id: string;
  title: string;
  content: string;
  author: string;
  published_at: string;
  featured_image: string | null;
  slug: string;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        if (!slug) return;
        
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("slug", slug)
          .eq("is_published", true)
          .single();

        if (error) throw error;
        setPost(data);
      } catch (error) {
        console.error("Error fetching blog post:", error);
        navigate("/blog", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug, navigate]);

  if (loading) {
    return (
      <Layout>
        <div className="container-custom py-24">
          <div className="max-w-4xl mx-auto animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/3 mb-12"></div>
            <div className="h-64 bg-slate-200 rounded mb-8"></div>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-slate-200 rounded w-full mb-3"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="container-custom py-24">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
            <p className="mb-8">The blog post you're looking for doesn't exist or isn't published yet.</p>
            <Link 
              to="/blog" 
              className="inline-flex items-center text-techlink-cyan hover:underline"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <PageTransition>
      <Layout>
        <div className="bg-white py-12 md:py-20">
          <div className="container-custom">
            <FadeIn>
              <div className="max-w-4xl mx-auto">
                <Link 
                  to="/blog" 
                  className="inline-flex items-center text-techlink-cyan hover:underline mb-8 block"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Blog
                </Link>

                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">{post.title}</h1>
                
                <div className="flex items-center text-slate-600 mb-8">
                  <span>By {post.author}</span>
                  <span className="mx-2">•</span>
                  <span>
                    {new Date(post.published_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                {post.featured_image && (
                  <div className="mb-12">
                    <img 
                      src={post.featured_image} 
                      alt={post.title} 
                      className="w-full h-auto rounded-lg shadow-md" 
                    />
                  </div>
                )}

                <div className="prose prose-lg max-w-none">
                  <ReactMarkdown>{post.content}</ReactMarkdown>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
};

export default BlogPost;
