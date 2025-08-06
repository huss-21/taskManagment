import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import ClientProcessTracker from '@/components/admin/ClientProcessTracker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle, Edit, Trash2, Eye, EyeOff, Download, FileText } from 'lucide-react';
import { exportClientsToExcel } from '@/utils/clientExport';
import ClientDocuments from '@/components/admin/ClientDocuments';

interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  notes: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  industry: string | null;
  contact_person: string | null;
  project_description: string | null;
  budget_range: string | null;
  source: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
}

const AdminClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessDialogOpen, setIsProcessDialogOpen] = useState(false);
  const [isDocumentsDialogOpen, setIsDocumentsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [selectedClientForProcess, setSelectedClientForProcess] = useState<Client | null>(null);
  const [selectedClientForDocuments, setSelectedClientForDocuments] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    address: '',
    website: '',
    industry: '',
    contact_person: '',
    project_description: '',
    budget_range: '',
    source: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    fetchClients();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('admin:clients')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'clients' 
        }, 
        (payload) => {
          console.log('Admin real-time update:', payload);
          fetchClients(); // Refetch all clients on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      setClients(data || []);
    } catch (error: any) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddEdit = async () => {
    try {
      const clientData = {
        ...formData,
        notes: formData.notes || null,
        phone: formData.phone || null,
        address: formData.address || null,
        website: formData.website || null,
        industry: formData.industry || null,
        contact_person: formData.contact_person || null,
        project_description: formData.project_description || null,
        budget_range: formData.budget_range || null,
        source: formData.source || null
      };
      
      if (isEditing && currentClient) {
        const { error } = await supabase
          .from('clients')
          .update(clientData)
          .eq('id', currentClient.id);
        
        if (error) throw error;
        
        toast.success('Client updated successfully');
      } else {
        const { error } = await supabase
          .from('clients')
          .insert([clientData]);
        
        if (error) throw error;
        
        toast.success('Client added successfully');
      }
      
      resetForm();
      fetchClients();
    } catch (error: any) {
      console.error('Error saving client:', error);
      toast.error(error.message || 'Failed to save client');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client? This will also remove all process tracking data.')) return;
    
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      toast.success('Client deleted successfully');
      fetchClients();
    } catch (error: any) {
      console.error('Error deleting client:', error);
      toast.error(error.message || 'Failed to delete client');
    }
  };

  const handleExportClients = () => {
    if (clients.length === 0) {
      toast.error('No clients to export');
      return;
    }
    
    try {
      exportClientsToExcel(clients);
      toast.success(`Exported ${clients.length} clients to Excel file`);
    } catch (error) {
      console.error('Error exporting clients:', error);
      toast.error('Failed to export clients');
    }
  };

  const openEditDialog = (client: Client) => {
    setIsEditing(true);
    setCurrentClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      company: client.company || '',
      phone: client.phone || '',
      address: client.address || '',
      website: client.website || '',
      industry: client.industry || '',
      contact_person: client.contact_person || '',
      project_description: client.project_description || '',
      budget_range: client.budget_range || '',
      source: client.source || '',
      status: client.status || 'active',
      notes: client.notes || ''
    });
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setIsEditing(false);
    setCurrentClient(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const openProcessDialog = (client: Client) => {
    setSelectedClientForProcess(client);
    setIsProcessDialogOpen(true);
  };

  const openDocumentsDialog = (client: Client) => {
    setSelectedClientForDocuments(client);
    setIsDocumentsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      company: '',
      phone: '',
      address: '',
      website: '',
      industry: '',
      contact_person: '',
      project_description: '',
      budget_range: '',
      source: '',
      status: 'active',
      notes: ''
    });
    setIsDialogOpen(false);
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Client Management</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportClients}>
              <Download className="mr-2 h-5 w-5" />
              Export to Excel
            </Button>
            <Button onClick={openAddDialog}>
              <PlusCircle className="mr-2 h-5 w-5" />
              Add Client
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        ) : clients.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 mb-4">No clients have been added yet.</p>
            <Button onClick={openAddDialog}>Add Your First Client</Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {clients.map((client) => (
              <div key={client.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold">{client.name}</h2>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        client.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {client.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div>
                        <strong>Company:</strong> {client.company || 'N/A'}
                      </div>
                      <div>
                        <strong>Email:</strong> {client.email}
                      </div>
                      <div>
                        <strong>Phone:</strong> {client.phone || 'N/A'}
                      </div>
                      <div>
                        <strong>Contact Person:</strong> {client.contact_person || 'N/A'}
                      </div>
                      <div>
                        <strong>Industry:</strong> {client.industry || 'N/A'}
                      </div>
                      <div>
                        <strong>Budget:</strong> {client.budget_range || 'N/A'}
                      </div>
                      <div>
                        <strong>Source:</strong> {client.source || 'N/A'}
                      </div>
                      <div>
                        <strong>Website:</strong> {client.website ? (
                          <a href={client.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {client.website}
                          </a>
                        ) : 'N/A'}
                      </div>
                    </div>
                    
                    {client.project_description && (
                      <div className="mt-4">
                        <strong>Project Description:</strong>
                        <p className="text-sm text-gray-600 mt-1">{client.project_description}</p>
                      </div>
                    )}
                    
                    {client.notes && (
                      <div className="mt-4">
                        <strong>Notes:</strong>
                        <p className="text-sm text-gray-600 mt-1">{client.notes}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <Button variant="ghost" size="sm" onClick={() => openProcessDialog(client)} title="View Process">
                      <Eye size={16} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openDocumentsDialog(client)} title="Manage Documents">
                      <FileText size={16} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(client)} title="Edit Client">
                      <Edit size={16} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(client.id)} title="Delete Client">
                      <Trash2 size={16} className="text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Client Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Client' : 'Add Client'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="text-sm font-medium block mb-1">
                    Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-medium block mb-1">
                    Email *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="company" className="text-sm font-medium block mb-1">
                    Company
                  </label>
                  <Input
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label htmlFor="contact_person" className="text-sm font-medium block mb-1">
                    Contact Person
                  </label>
                  <Input
                    id="contact_person"
                    name="contact_person"
                    value={formData.contact_person}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="text-sm font-medium block mb-1">
                    Phone
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label htmlFor="website" className="text-sm font-medium block mb-1">
                    Website
                  </label>
                  <Input
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="industry" className="text-sm font-medium block mb-1">
                    Industry
                  </label>
                  <Input
                    id="industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label htmlFor="budget_range" className="text-sm font-medium block mb-1">
                    Budget Range
                  </label>
                  <Select onValueChange={(value) => handleSelectChange('budget_range', value)} value={formData.budget_range}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select budget range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="under-5k">Under $5,000</SelectItem>
                      <SelectItem value="5k-15k">$5,000 - $15,000</SelectItem>
                      <SelectItem value="15k-30k">$15,000 - $30,000</SelectItem>
                      <SelectItem value="30k-50k">$30,000 - $50,000</SelectItem>
                      <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
                      <SelectItem value="over-100k">Over $100,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="source" className="text-sm font-medium block mb-1">
                    How they found us
                  </label>
                  <Select onValueChange={(value) => handleSelectChange('source', value)} value={formData.source}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="website">Website</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="social-media">Social Media</SelectItem>
                      <SelectItem value="google">Google Search</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                      <SelectItem value="email-marketing">Email Marketing</SelectItem>
                      <SelectItem value="event">Event/Conference</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label htmlFor="status" className="text-sm font-medium block mb-1">
                    Status
                  </label>
                  <Select onValueChange={(value) => handleSelectChange('status', value)} value={formData.status}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="prospect">Prospect</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label htmlFor="address" className="text-sm font-medium block mb-1">
                  Address
                </label>
                <Textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={2}
                />
              </div>
              
              <div>
                <label htmlFor="project_description" className="text-sm font-medium block mb-1">
                  Project Description
                </label>
                <Textarea
                  id="project_description"
                  name="project_description"
                  value={formData.project_description}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
              
              <div>
                <label htmlFor="notes" className="text-sm font-medium block mb-1">
                  Notes
                </label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button onClick={handleAddEdit}>
                {isEditing ? 'Update' : 'Add'} Client
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Process Tracker Dialog */}
        <Dialog open={isProcessDialogOpen} onOpenChange={setIsProcessDialogOpen}>
          <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Client Process Tracking</DialogTitle>
            </DialogHeader>
            {selectedClientForProcess && (
              <ClientProcessTracker 
                clientId={selectedClientForProcess.id}
                clientName={selectedClientForProcess.name}
              />
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsProcessDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Documents Management Dialog */}
        <Dialog open={isDocumentsDialogOpen} onOpenChange={setIsDocumentsDialogOpen}>
          <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Client Documents</DialogTitle>
            </DialogHeader>
            {selectedClientForDocuments && (
              <ClientDocuments 
                clientId={selectedClientForDocuments.id}
                clientName={selectedClientForDocuments.name}
              />
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDocumentsDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminClients;
