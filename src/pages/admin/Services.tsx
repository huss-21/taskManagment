
import { useState, useEffect } from 'react';
import { useServices } from '@/hooks/useServices';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlusCircle, Edit, Trash2, Upload } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  categories?: string[];
  videourl?: string;
  created_at: string;
}

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All services' },
  { id: 'workflow', label: 'Workflow Automation' },
  { id: 'ai', label: 'AI Solution' },
  { id: 'integration', label: 'Integration' },
  { id: 'custom', label: 'Custom Development' }
];

const AdminServices = () => {
  const { isLoading, fetchServices, addService, updateService, deleteService } = useServices();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentService, setCurrentService] = useState<Service | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['all']);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: '',
    features: '',
    categories: ['all'],
    videourl: ''
  });

  useEffect(() => {
    loadServices();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('admin:services')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'services' 
        }, 
        (payload) => {
          console.log('Admin real-time update:', payload);
          loadServices(); // Refetch all services on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadServices = async () => {
    setLoading(true);
    const { data, error } = await fetchServices();
    if (error) {
      console.error('Error loading services:', error);
      toast.error('Failed to load services');
    } else {
      setServices(data || []);
    }
    setLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    setSelectedCategories(prev => {
      // If checking "All services", add it if not already there
      if (categoryId === 'all' && checked && !prev.includes('all')) {
        return [...prev, 'all'];
      }
      
      // If unchecking "All services", don't allow if it's the only one
      if (categoryId === 'all' && !checked) {
        if (prev.length === 1 && prev[0] === 'all') {
          toast.error("At least one category must be selected");
          return prev;
        }
        return prev.filter(cat => cat !== 'all');
      }
      
      // For other categories
      if (checked) {
        return [...prev, categoryId];
      } else {
        if (prev.length === 1) {
          toast.error("At least one category must be selected");
          return prev;
        }
        return prev.filter(cat => cat !== categoryId);
      }
    });
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
    }
  };

  const uploadVideo = async () => {
    if (!videoFile) return null;
    
    try {
      setVideoUploading(true);
      
      const fileExt = videoFile.name.split('.').pop();
      const filePath = `service-videos/${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('services')
        .upload(filePath, videoFile);
      
      if (uploadError) throw uploadError;
      
      // Get public URL
      const { data } = supabase.storage
        .from('services')
        .getPublicUrl(filePath);
      
      return data.publicUrl;
    } catch (error: any) {
      console.error('Error uploading video:', error);
      toast.error('Failed to upload video');
      return null;
    } finally {
      setVideoUploading(false);
    }
  };

  const handleAddEdit = async () => {
    try {
      let videourl = formData.videourl;
      
      // Upload video if a new file is selected
      if (videoFile) {
        const uploadedUrl = await uploadVideo();
        if (uploadedUrl) {
          videourl = uploadedUrl;
        }
      }
      
      // Convert category IDs to labels for database storage
      const mappedCategories = selectedCategories.map(cat => {
        if (cat === 'all') return 'All services';
        const category = SERVICE_CATEGORIES.find(c => c.id === cat);
        return category ? category.label : cat;
      });
      
      const serviceData = {
        ...formData,
        categories: mappedCategories,
        videourl
      };
      
      console.log('Saving service with data:', serviceData);
      
      if (isEditing && currentService) {
        const result = await updateService(currentService.id, serviceData);
        if (result.success) {
          loadServices();
          resetForm();
        }
      } else {
        const result = await addService(serviceData);
        if (result.success) {
          loadServices();
          resetForm();
        }
      }
    } catch (error: any) {
      console.error('Error saving service:', error);
      toast.error(error.message || 'Failed to save service');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    
    const result = await deleteService(id);
    if (result.success) {
      loadServices();
    }
  };

  const openEditDialog = (service: Service) => {
    setIsEditing(true);
    setCurrentService(service);
    
    // Map category names back to IDs for the form
    const categoryIds = (service.categories || ['All services']).map(categoryName => {
      // Handle "All services" specially
      if (categoryName === 'All services') return 'all';
      
      // Find the category ID by label
      const category = SERVICE_CATEGORIES.find(c => c.label === categoryName);
      return category ? category.id : categoryName.toLowerCase();
    });
    
    setFormData({
      title: service.title,
      description: service.description,
      icon: service.icon,
      features: service.features,
      categories: categoryIds,
      videourl: service.videourl || ''
    });
    
    setSelectedCategories(categoryIds);
    setVideoFile(null);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setIsEditing(false);
    setCurrentService(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      icon: '',
      features: '',
      categories: ['all'],
      videourl: ''
    });
    setSelectedCategories(['all']);
    setVideoFile(null);
    setIsDialogOpen(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 w-full">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Services</h1>
            <p className="text-muted-foreground">Create and manage service offerings</p>
          </div>
          <Button onClick={openAddDialog}>
            <PlusCircle className="mr-2 h-5 w-5" />
            Add New Service
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center w-full">
            <p className="text-gray-600 mb-4">No services have been added yet.</p>
            <Button onClick={openAddDialog}>Add Your First Service</Button>
          </div>
        ) : (
          <div className="grid gap-4 w-full">
            {services.map((service) => (
              <div key={service.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-techlink-cyan/10 text-techlink-cyan text-xl">
                      {service.icon}
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">{service.title}</h2>
                      <p className="text-sm text-gray-500 mt-1">{service.description.substring(0, 100)}...</p>
                      {service.categories && service.categories.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-500">
                            Categories: {service.categories.join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(service)}>
                      <Edit size={16} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(service.id)}>
                      <Trash2 size={16} className="text-red-500" />
                    </Button>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-600">
                    {service.videourl ? (
                      <span className="text-green-600 flex items-center">
                        <Upload size={14} className="mr-1" /> Video available
                      </span>
                    ) : (
                      <span className="text-amber-600">No video uploaded yet</span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Service' : 'Add New Service'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="col-span-3"
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="icon" className="text-right">
                  Icon (Unicode)
                </Label>
                <Input
                  id="icon"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  className="col-span-3"
                  placeholder="e.g. 🚀, 💡, 🔧"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label className="text-right">
                  Categories
                </Label>
                <div className="col-span-3 space-y-2">
                  {SERVICE_CATEGORIES.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`category-${category.id}`}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) => {
                          handleCategoryChange(category.id, checked === true);
                        }}
                        disabled={category.id === 'all'}
                      />
                      <label
                        htmlFor={`category-${category.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {category.label}
                        {category.id === 'all' && ' (always selected)'}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="features" className="text-right">
                  Features
                </Label>
                <Textarea
                  id="features"
                  name="features"
                  value={formData.features}
                  onChange={handleInputChange}
                  className="col-span-3"
                  rows={5}
                  placeholder="One feature per line"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="video" className="text-right">
                  Video (optional)
                </Label>
                <div className="col-span-3">
                  <Input
                    id="video"
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="mb-2"
                  />
                  {formData.videourl && (
                    <div className="text-sm text-gray-500 flex items-center">
                      <Upload size={14} className="mr-1" /> 
                      Current video: {formData.videourl.split('/').pop()}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Upload a video showcase of this service (optional)
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button onClick={handleAddEdit} disabled={videoUploading || isLoading}>
                {videoUploading || isLoading ? 'Saving...' : isEditing ? 'Update' : 'Add'} Service
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminServices;
