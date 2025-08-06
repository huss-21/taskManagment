
import { useState } from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export const UserManagement = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLeader, setIsLeader] = useState(false);
  const { isLeader: currentUserIsLeader } = useUserProfile();

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUserIsLeader) {
      toast.error('Only team leaders can create new users');
      return;
    }

    try {
      // First create the user in auth system
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) throw authError;

      if (authData.user) {
        // Update the profile type
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update({ 
            name,
            profile_type: isLeader ? 'team_leader' : 'team_member'
          })
          .eq('id', authData.user.id);

        if (updateError) throw updateError;

        toast.success('User created successfully');
        setEmail('');
        setPassword('');
        setName('');
        setIsLeader(false);
      }
    } catch (error: any) {
      console.error('Error creating user:', error);
      toast.error(error.message || 'Failed to create user');
    }
  };

  if (!currentUserIsLeader) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Create New User</h2>
        <p className="text-muted-foreground">Add team members or leaders to the system</p>
      </div>

      <form onSubmit={createUser} className="space-y-4 max-w-md">
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter user's name"
            required
          />
        </div>
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter user's email"
            required
          />
        </div>
        
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter temporary password"
            required
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="isLeader"
            checked={isLeader}
            onChange={(e) => setIsLeader(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="isLeader" className="text-sm font-medium">
            Make this user a team leader
          </label>
        </div>
        
        <Button type="submit">Create User</Button>
      </form>
    </div>
  );
};
