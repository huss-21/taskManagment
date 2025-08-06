import React, { useState, useEffect } from 'react';
import { Plus, UserMinus, Crown, User } from 'lucide-react';
import { useTeams, Team, TeamMember } from '@/hooks/useTeams';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

interface TeamMembersDialogProps {
  team: Team;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  profile_type: string;
}

export const TeamMembersDialog: React.FC<TeamMembersDialogProps> = ({
  team,
  open,
  onOpenChange,
}) => {
  const { fetchTeamMembers, addTeamMember, removeTeamMember, updateMemberRole } = useTeams();
  const { toast } = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadTeamMembers();
      loadAvailableUsers();
    }
  }, [open, team.id]);

  const loadTeamMembers = async () => {
    setMembersLoading(true);
    const result = await fetchTeamMembers(team.id);
    if (result.success) {
      setMembers(result.data || []);
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
    setMembersLoading(false);
  };

  const loadAvailableUsers = async () => {
    try {
      // Get all users
      const { data: allUsers, error: usersError } = await supabase
        .from('user_profiles')
        .select('id, name, email, profile_type')
        .order('name');

      if (usersError) throw usersError;

      // Get current team member IDs
      const memberIds = members.map(m => m.user_id);
      
      // Filter out users who are already team members
      const available = (allUsers || []).filter(user => !memberIds.includes(user.id));
      setAvailableUsers(available);
    } catch (error) {
      console.error('Failed to fetch available users:', error);
    }
  };

  useEffect(() => {
    if (members.length > 0) {
      loadAvailableUsers();
    }
  }, [members]);

  const handleAddMember = async () => {
    if (!selectedUserId) return;

    setLoading(true);
    const result = await addTeamMember(team.id, selectedUserId);
    
    if (result.success) {
      setSelectedUserId('');
      await loadTeamMembers();
      toast({
        title: "Success",
        description: "Member added to team",
      });
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const handleRemoveMember = async (userId: string) => {
    const result = await removeTeamMember(team.id, userId);
    
    if (result.success) {
      await loadTeamMembers();
      toast({
        title: "Success",
        description: "Member removed from team",
      });
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'member' | 'lead') => {
    const result = await updateMemberRole(team.id, userId, newRole);
    
    if (result.success) {
      await loadTeamMembers();
      toast({
        title: "Success",
        description: "Member role updated",
      });
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Team Members</DialogTitle>
          <DialogDescription>
            Add or remove members from "{team.name}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Member Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add New Member</CardTitle>
              <CardDescription>
                Select a user to add to this team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select user to add" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                        {user.profile_type === 'team_leader' && (
                          <Badge variant="secondary" className="ml-2">
                            Leader
                          </Badge>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  onClick={handleAddMember} 
                  disabled={!selectedUserId || loading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Current Members Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Members</CardTitle>
              <CardDescription>
                {members.length} member{members.length !== 1 ? 's' : ''} in this team
              </CardDescription>
            </CardHeader>
            <CardContent>
              {membersLoading ? (
                <div className="text-center py-4">Loading members...</div>
              ) : members.length === 0 ? (
                <div className="text-center py-8">
                  <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No members in this team yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>
                            {getInitials(member.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.user.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {member.user.email}
                          </p>
                        </div>
                        <Badge variant={member.user.profile_type === 'team_leader' ? 'default' : 'secondary'}>
                          {member.user.profile_type === 'team_leader' ? 'Leader' : 'Member'}
                        </Badge>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Select
                          value={member.role}
                          onValueChange={(value: 'member' | 'lead') => 
                            handleRoleChange(member.user_id, value)
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="member">
                              <div className="flex items-center">
                                <User className="h-4 w-4 mr-2" />
                                Member
                              </div>
                            </SelectItem>
                            <SelectItem value="lead">
                              <div className="flex items-center">
                                <Crown className="h-4 w-4 mr-2" />
                                Lead
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <UserMinus className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove Member</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to remove {member.user.name} from this team?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleRemoveMember(member.user_id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};