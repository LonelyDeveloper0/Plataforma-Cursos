
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getUsers } from '@/actions/user';
import { UserTable } from './_components/user-table';
import { AdminTabs } from './_components/admin-tabs';


export default async function AdminPage() {
  const users = await getUsers();

  return (
    <div className="space-y-8">
       <Card>
        <CardHeader>
            <CardTitle className="text-2xl font-headline">Painel de Administração</CardTitle>
            <CardDescription>Gerencie usuários, cursos e outras configurações da plataforma.</CardDescription>
        </CardHeader>
      </Card>
      
      <AdminTabs users={users} />
    </div>
  );
}
