// Mon compte : infos du compte connecté ; les admins voient aussi la liste des comptes.
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '@/api.js';
import { useAuth } from '@/hooks/useAuth.jsx';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Loading from '@/components/Loading.jsx';
import PageHeader from '@/components/PageHeader.jsx';
import { initiales } from '@/components/UserMenu.jsx';

export default function Compte() {
  const { user, loading } = useAuth();
  const [users, setUsers] = useState(null);

  useEffect(() => {
    if (user?.role === 'admin')
      api
        .getUsers()
        .then(setUsers)
        .catch(() => setUsers(null));
  }, [user]);

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/connexion" replace />;

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <PageHeader titre="Mon compte" />
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="bg-primary text-lg text-primary-foreground">
              {initiales(user.username)}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <CardTitle className="flex items-center gap-2 text-xl">
              {user.username}
              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
            </CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
        </CardHeader>
      </Card>

      {users && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Comptes</CardTitle>
            <CardDescription>Visible par les administrateurs seulement.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Rôle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.username}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
