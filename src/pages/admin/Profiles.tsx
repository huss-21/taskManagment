
import { useState, useEffect } from 'react';
import { useUserProfile, UserProfile } from '@/hooks/useUserProfile';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, UserCircle, Search, Shield, User, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const ProfilesPage = () => {
  const { userProfile, isLeader, loading, getAllProfiles, updateUserProfileType, createUserWithRole, updateUserDisplayName } = useUserProfile();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDisplayNameDialogOpen, setIsDisplayNameDialogOpen] = useState(false);
  const [editingDisplayName, setEditingDisplayName] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(20);
  
  // Create user form state
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'team_member' as 'team_leader' | 'team_member'
  });
  
  useEffect(() => {
    // Redirect if not a team leader
    if (!loading && userProfile && !isLeader) {
      toast.error('Only team leaders can access this page');
      navigate('/admin/dashboard');
      return;
    }
    
    if (isLeader && !loading && userProfile) {
      loadProfilesData();
    }
  }, [isLeader, loading, navigate, userProfile]);

  // Separate useEffect for search and pagination
  useEffect(() => {
    if (isLeader && !loading && userProfile) {
      loadProfilesData();
    }
  }, [searchTerm, currentPage]);

  const loadProfilesData = async () => {
    setIsLoading(true);
    try {
      const result = await getAllProfiles(searchTerm, pageSize, currentPage * pageSize);
      
      if (result.error) {
        toast.error('Failed to load profiles');
        console.error('Error loading profiles:', result.error);
      } else if (result.data) {
        setProfiles(result.data);
        setTotalCount(result.totalCount);
      }
    } catch (err) {
      console.error('Unexpected error loading profiles:', err);
      toast.error('Unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleEditProfile = (profile: UserProfile) => {
    setSelectedProfile(profile);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateProfileType = async () => {
    if (!selectedProfile) return;
    
    const newType = selectedProfile.profile_type === 'team_leader' ? 'team_member' : 'team_leader';
    
    const result = await updateUserProfileType(selectedProfile.id, newType);
    
    if (result.success) {
      setProfiles(profiles.map(p => 
        p.id === selectedProfile.id ? { ...p, profile_type: newType } : p
      ));
      setIsEditDialogOpen(false);
      toast.success(`User role updated successfully to ${newType === 'team_leader' ? 'Team Leader' : 'Team Member'}`);
      // Reload profiles to get fresh data
      const result = await getAllProfiles(searchTerm, pageSize, currentPage * pageSize);
      if (result.data) {
        setProfiles(result.data);
        setTotalCount(result.totalCount);
      }
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error('Please fill in all fields');
      return;
    }

    const result = await createUserWithRole(newUser.email, newUser.password, newUser.name, newUser.role);
    
    if (result.success) {
      setIsCreateDialogOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'team_member' });
      // Reload profiles
      const profilesResult = await getAllProfiles(searchTerm, pageSize, currentPage * pageSize);
      if (profilesResult.data) {
        setProfiles(profilesResult.data);
        setTotalCount(profilesResult.totalCount);
      }
    }
  };

  const handleEditDisplayName = (profile: UserProfile) => {
    setSelectedProfile(profile);
    setEditingDisplayName(profile.display_name || profile.name);
    setIsDisplayNameDialogOpen(true);
  };

  const handleUpdateDisplayName = async () => {
    if (!selectedProfile || !editingDisplayName.trim()) {
      toast.error('Please enter a display name');
      return;
    }

    const result = await updateUserDisplayName(selectedProfile.id, editingDisplayName.trim());
    
    if (result.success) {
      setProfiles(profiles.map(p => 
        p.id === selectedProfile.id ? { ...p, display_name: editingDisplayName.trim() } : p
      ));
      setIsDisplayNameDialogOpen(false);
      setEditingDisplayName('');
      // Reload profiles to get fresh data
      const profilesResult = await getAllProfiles(searchTerm, pageSize, currentPage * pageSize);
      if (profilesResult.data) {
        setProfiles(profilesResult.data);
        setTotalCount(profilesResult.totalCount);
      }
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(0); // Reset to first page when searching
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  
  const filteredProfiles = profiles; // Already filtered by the database function

  const totalPages = Math.ceil(totalCount / pageSize);
  
  if (loading || !isLeader) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-70px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">User Profiles</h1>
          <p className="text-muted-foreground">
            Manage team members and their roles
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            Add User
          </Button>
          
          <div className="relative max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search profiles..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Display Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : filteredProfiles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  {searchTerm ? 'No profiles found matching your search' : 'No profiles found'}
                </TableCell>
              </TableRow>
            ) : (
              filteredProfiles.map((profile) => (
                <TableRow key={profile.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={profile.avatar_url || undefined} />
                        <AvatarFallback>
                          {profile.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center">
                        {profile.profile_type === 'team_leader' ? 
                          <Shield className="h-4 w-4 mr-2 text-primary" /> : 
                          <User className="h-4 w-4 mr-2 text-muted-foreground" />
                        }
                        <span>{profile.name}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">
                        {profile.display_name || 'Not set'}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditDisplayName(profile)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>{profile.email}</TableCell>
                  <TableCell>
                    <span className={
                      profile.profile_type === 'team_leader' 
                        ? 'inline-flex items-center rounded-full bg-primary/20 px-2.5 py-1 text-xs font-medium text-primary' 
                        : 'inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800'
                    }>
                      {profile.profile_type === 'team_leader' ? 'Team Leader' : 'Team Member'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditProfile(profile)}
                      disabled={profile.id === userProfile?.id} // Can't edit own role
                    >
                      {profile.id === userProfile?.id ? 'Current User' : 'Change Role'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, totalCount)} of {totalCount} profiles
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
            >
              Previous
            </Button>
            <span className="text-sm">
              Page {currentPage + 1} of {totalPages}
            </span>
            <Button
              variant="outline" 
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages - 1}
            >
              Next
            </Button>
          </div>
        </div>
      )}
      
      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Add a new team member or administrator to the system
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                placeholder="Enter full name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                placeholder="Enter email address"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Temporary Password</Label>
              <Input
                id="password"
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                placeholder="Enter temporary password"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={newUser.role}
                onValueChange={(value: any) => setNewUser({...newUser, role: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="team_member">Team Member</SelectItem>
                  <SelectItem value="team_leader">Team Leader</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleCreateUser}>
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {selectedProfile?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedProfile && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={selectedProfile.profile_type}
                  onValueChange={(value: any) => 
                    setSelectedProfile({...selectedProfile, profile_type: value})
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="team_leader">Team Leader</SelectItem>
                    <SelectItem value="team_member">Team Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">Role Permissions:</p>
                <ul className="list-disc list-inside mt-1">
                  <li>Team Leaders can manage all users and content</li>
                  <li>Team Members have limited access to content</li>
                </ul>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleUpdateProfileType}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Display Name Dialog */}
      <Dialog open={isDisplayNameDialogOpen} onOpenChange={setIsDisplayNameDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Display Name</DialogTitle>
            <DialogDescription>
              Update the display name for {selectedProfile?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="display-name">Display Name</Label>
              <Input
                id="display-name"
                value={editingDisplayName}
                onChange={(e) => setEditingDisplayName(e.target.value)}
                placeholder="Enter display name"
              />
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>The display name will be shown throughout the application. If not set, the regular name will be used.</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDisplayNameDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleUpdateDisplayName}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfilesPage;
