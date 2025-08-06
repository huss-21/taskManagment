import React, { useState } from 'react';
import { Plus, Users, Edit, Trash2, UserPlus, ListTodo } from 'lucide-react';
import { useTeams, Team } from '@/hooks/useTeams';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { TeamForm } from '@/components/admin/TeamForm';
import { TeamMembersDialog } from '@/components/admin/TeamMembersDialog';
import { TeamTasksView } from '@/components/admin/TeamTasksView';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

const TeamsPage: React.FC = () => {
  const { teams, loading, error, deleteTeam, fetchTeams } = useTeams();
  const { toast } = useToast();
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
  const [viewingTeamTasks, setViewingTeamTasks] = useState<Team | null>(null);

  const handleDeleteTeam = async (teamId: string) => {
    const result = await deleteTeam(teamId);
    if (result.success) {
      toast({
        title: "Success",
        description: "Team deleted successfully",
      });
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setIsEditDialogOpen(true);
  };

  const handleViewMembers = (team: Team) => {
    setSelectedTeam(team);
    setIsMembersDialogOpen(true);
  };

  const handleViewTasks = (team: Team) => {
    setViewingTeamTasks(team);
  };

  const handleTeamCreated = () => {
    setIsCreateDialogOpen(false);
    fetchTeams();
    toast({
      title: "Success",
      description: "Team created successfully",
    });
  };

  const handleTeamUpdated = () => {
    setIsEditDialogOpen(false);
    setSelectedTeam(null);
    fetchTeams();
    toast({
      title: "Success",
      description: "Team updated successfully",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-pulse">Loading teams...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive">Error: {error}</p>
        </div>
      </div>
    );
  }

  // If viewing team tasks, show the team tasks view
  if (viewingTeamTasks) {
    return (
      <TeamTasksView 
        team={viewingTeamTasks} 
        onBack={() => setViewingTeamTasks(null)} 
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground">
            Manage teams and their members
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
              <DialogDescription>
                Create a new team and assign a team leader.
              </DialogDescription>
            </DialogHeader>
            <TeamForm onSuccess={handleTeamCreated} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No teams yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by creating your first team.
            </p>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Team
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Team</DialogTitle>
                  <DialogDescription>
                    Create a new team and assign a team leader.
                  </DialogDescription>
                </DialogHeader>
                <TeamForm onSuccess={handleTeamCreated} />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <Card key={team.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{team.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {team.description || 'No description'}
                    </CardDescription>
                  </div>
                  <div className="flex space-x-1 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditTeam(team)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Team</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{team.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteTeam(team.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {team.team_leader && (
                    <div>
                      <p className="text-sm text-muted-foreground">Team Leader</p>
                      <p className="text-sm font-medium">{team.team_leader.name}</p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {team.member_count || 0} member{(team.member_count || 0) !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <Badge variant="secondary">
                      {new Date(team.created_at).toLocaleDateString()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleViewMembers(team)}
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Members
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleViewTasks(team)}
                    >
                      <ListTodo className="h-4 w-4 mr-2" />
                      Tasks
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Team Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>
              Update team information and settings.
            </DialogDescription>
          </DialogHeader>
          {selectedTeam && (
            <TeamForm 
              team={selectedTeam} 
              onSuccess={handleTeamUpdated} 
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Team Members Dialog */}
      {selectedTeam && (
        <TeamMembersDialog
          team={selectedTeam}
          open={isMembersDialogOpen}
          onOpenChange={setIsMembersDialogOpen}
        />
      )}
    </div>
  );
};

export default TeamsPage;