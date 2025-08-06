import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { PlusCircle, FileText, Pencil, Trash2, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Define schema for blog post form
const blogPostSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  slug: z.string().min(3, { message: "Slug must be at least 3 characters" }).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must contain only lowercase letters, numbers, and hyphens"
  }),
  excerpt: z.string().min(10, { message: "Excerpt must be at least 10 characters" }).max(200, { message: "Excerpt cannot exceed 200 characters" }),
  content: z.string().min(50, { message: "Content must be at least 50 characters" }),
  featured_image: z.string().url({ message: "Must be a valid URL" }).optional().nullable(),
  author: z.string().min(2, { message: "Author name is required" }),
  is_published: z.boolean().default(false),
});

type BlogPostFormValues = z.infer<typeof blogPostSchema>;

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  author: string;
  is_published: boolean;
  published_at: string;
  updated_at: string;
}

const AdminBlog = () => {
  const [activeTab, setActiveTab] = useState<"all" | "published" | "drafts">("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentPost, setCurrentPost] = useState<BlogPost | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Set document title
  useEffect(() => {
    document.title = "Manage Blog Posts | Tech Link Admin";
  }, []);

  // Form setup
  const form = useForm<BlogPostFormValues>({
    resolver: zodResolver(blogPostSchema),
    defaultValues: {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      featured_image: "",
      author: "",
      is_published: false,
    },
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!isAddDialogOpen) {
      setIsEditMode(false);
      setCurrentPost(null);
      form.reset({
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        featured_image: "",
        author: "",
        is_published: false,
      });
    }
  }, [isAddDialogOpen, form]);

  // Set form values when editing
  useEffect(() => {
    if (currentPost && isEditMode) {
      form.reset({
        title: currentPost.title,
        slug: currentPost.slug,
        excerpt: currentPost.excerpt || "",
        content: currentPost.content,
        featured_image: currentPost.featured_image || "",
        author: currentPost.author,
        is_published: currentPost.is_published,
      });
    }
  }, [currentPost, isEditMode, form]);

  // Auto-generate slug from title
  const handleTitleChange = (value: string) => {
    if (!isEditMode) {
      const slug = value
        .toLowerCase()
        .replace(/[^\w\s]/gi, '')
        .replace(/\s+/g, '-');
      form.setValue('slug', slug);
    }
  };

  // Fetch blog posts
  const { data: blogPosts = [], isLoading } = useQuery({
    queryKey: ['blogPosts', activeTab],
    queryFn: async () => {
      let query = supabase
        .from('blog_posts')
        .select('*')
        .order('published_at', { ascending: false });
      
      if (activeTab === 'published') {
        query = query.eq('is_published', true);
      } else if (activeTab === 'drafts') {
        query = query.eq('is_published', false);
      }
      
      const { data, error } = await query;
      
      if (error) {
        throw error;
      }
      
      return data as BlogPost[];
    },
  });

  // Create blog post mutation
  const createPostMutation = useMutation({
    mutationFn: async (values: BlogPostFormValues) => {
      const { error, data } = await supabase
        .from('blog_posts')
        .insert([{
          title: values.title,
          slug: values.slug,
          excerpt: values.excerpt,
          content: values.content,
          featured_image: values.featured_image || null,
          author: values.author,
          is_published: values.is_published,
          published_at: values.is_published ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        }])
        .select();
      
      if (error) throw error;
      return data[0];
    },
    onSuccess: () => {
      toast.success("Blog post created successfully");
      setIsAddDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
    onError: (error) => {
      console.error("Error creating blog post:", error);
      toast.error("Failed to create blog post");
    }
  });

  // Update blog post mutation
  const updatePostMutation = useMutation({
    mutationFn: async (values: BlogPostFormValues & { id: string }) => {
      const { id, ...postData } = values;
      
      // Only update published_at if is_published changed from false to true
      const updateData: any = {
        ...postData,
        updated_at: new Date().toISOString()
      };
      
      if (postData.is_published && currentPost && !currentPost.is_published) {
        updateData.published_at = new Date().toISOString();
      }
      
      const { error, data } = await supabase
        .from('blog_posts')
        .update(updateData)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return data[0];
    },
    onSuccess: () => {
      toast.success("Blog post updated successfully");
      setIsAddDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
    onError: (error) => {
      console.error("Error updating blog post:", error);
      toast.error("Failed to update blog post");
    }
  });

  // Delete blog post mutation
  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      toast.success("Blog post deleted successfully");
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
    onError: (error) => {
      console.error("Error deleting blog post:", error);
      toast.error("Failed to delete blog post");
    }
  });

  // Handle form submission
  const onSubmit = (values: BlogPostFormValues) => {
    if (isEditMode && currentPost) {
      updatePostMutation.mutate({ ...values, id: currentPost.id });
    } else {
      createPostMutation.mutate(values);
    }
  };

  // Handle delete confirmation
  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this blog post?")) {
      deletePostMutation.mutate(id);
    }
  };

  // Handle edit post
  const handleEdit = (post: BlogPost) => {
    setCurrentPost(post);
    setIsEditMode(true);
    setIsAddDialogOpen(true);
  };

  // Handle view post
  const handleView = (post: BlogPost) => {
    setCurrentPost(post);
    setIsViewDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog Posts</h1>
          <p className="text-muted-foreground">Manage your blog content</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isEditMode ? "Edit Blog Post" : "Create New Blog Post"}</DialogTitle>
              <DialogDescription>
                {isEditMode ? "Update your blog post information below" : "Add a new blog post to your website"}
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter post title" 
                          {...field} 
                          onChange={(e) => {
                            field.onChange(e);
                            handleTitleChange(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="enter-post-slug" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Excerpt</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief summary of the post" 
                          className="resize-none"
                          rows={2}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content (Markdown)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Write your post content using Markdown..." 
                          className="resize-none"
                          rows={10}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="featured_image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Featured Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/image.jpg" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author</FormLabel>
                      <FormControl>
                        <Input placeholder="Author name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="is_published"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Publish</FormLabel>
                        <FormDescription>
                          {field.value
                            ? "This post will be visible on your website"
                            : "This post will be saved as a draft"}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createPostMutation.isPending || updatePostMutation.isPending}>
                    {isEditMode ? "Update Post" : "Create Post"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
        
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{currentPost?.title}</DialogTitle>
              <div className="flex items-center text-sm text-muted-foreground mt-1 gap-2">
                <span>By {currentPost?.author}</span>
                <span>•</span>
                <span>
                  {currentPost?.published_at 
                    ? new Date(currentPost.published_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                    : 'Unpublished'
                  }
                </span>
                <span className={cn(
                  "ml-2 rounded-full px-2 py-0.5 text-xs",
                  currentPost?.is_published 
                    ? "bg-green-100 text-green-700" 
                    : "bg-amber-100 text-amber-700"
                )}>
                  {currentPost?.is_published ? "Published" : "Draft"}
                </span>
              </div>
            </DialogHeader>
            
            {currentPost?.featured_image && (
              <div className="mb-4">
                <img 
                  src={currentPost.featured_image} 
                  alt={currentPost.title}
                  className="w-full h-auto rounded-md object-cover max-h-64"
                />
              </div>
            )}
            
            <div className="prose prose-sm max-w-none">
              <h3>Excerpt:</h3>
              <p>{currentPost?.excerpt}</p>
              
              <h3 className="mt-4">Content:</h3>
              <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-md text-sm">
                {currentPost?.content}
              </pre>
            </div>
            
            <div className="flex justify-between mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsViewDialogOpen(false);
                  if (currentPost) {
                    window.open(`/blog/${currentPost.slug}`, '_blank');
                  }
                }}
                disabled={!currentPost?.is_published}
              >
                View on site
              </Button>
              
              <div className="space-x-2">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  Close
                </Button>
                {currentPost && (
                  <Button 
                    variant="default" 
                    onClick={() => {
                      setIsViewDialogOpen(false);
                      handleEdit(currentPost);
                    }}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <Tabs defaultValue="all" value={activeTab} onValueChange={(value) => setActiveTab(value as "all" | "published" | "drafts")}>
        <TabsList>
          <TabsTrigger value="all">All Posts</TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
          <TabsTrigger value="drafts">Drafts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Blog Posts</CardTitle>
              <CardDescription>
                View and manage all your blog posts
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : blogPosts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No blog posts found. Create your first post to get started.
                </div>
              ) : (
                <div className="grid gap-4">
                  {blogPosts.map((post) => (
                    <div key={post.id} className="flex items-center justify-between p-4 border rounded-md">
                      <div className="flex items-center space-x-4">
                        <div className={cn(
                          "w-2 h-12 rounded",
                          post.is_published ? "bg-green-500" : "bg-amber-500"
                        )} />
                        <div>
                          <h3 className="font-medium">{post.title}</h3>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span>By {post.author}</span>
                            <span>•</span>
                            <span>{new Date(post.updated_at).toLocaleDateString()}</span>
                            <span className={cn(
                              "ml-2 rounded-full px-2 py-0.5 text-xs",
                              post.is_published 
                                ? "bg-green-100 text-green-700" 
                                : "bg-amber-100 text-amber-700"
                            )}>
                              {post.is_published ? "Published" : "Draft"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleView(post)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(post)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(post.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="published" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Published Posts</CardTitle>
              <CardDescription>
                View and manage your published blog posts
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : blogPosts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No published posts found.
                </div>
              ) : (
                <div className="grid gap-4">
                  {blogPosts.map((post) => (
                    <div key={post.id} className="flex items-center justify-between p-4 border rounded-md">
                      <div className="flex items-center space-x-4">
                        <div className="w-2 h-12 rounded bg-green-500" />
                        <div>
                          <h3 className="font-medium">{post.title}</h3>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span>By {post.author}</span>
                            <span>•</span>
                            <span>{new Date(post.published_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleView(post)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(post)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(post.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="drafts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Draft Posts</CardTitle>
              <CardDescription>
                View and manage your unpublished draft posts
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : blogPosts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No draft posts found.
                </div>
              ) : (
                <div className="grid gap-4">
                  {blogPosts.map((post) => (
                    <div key={post.id} className="flex items-center justify-between p-4 border rounded-md">
                      <div className="flex items-center space-x-4">
                        <div className="w-2 h-12 rounded bg-amber-500" />
                        <div>
                          <h3 className="font-medium">{post.title}</h3>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span>By {post.author}</span>
                            <span>•</span>
                            <span>Last updated: {new Date(post.updated_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleView(post)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(post)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(post.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminBlog;
