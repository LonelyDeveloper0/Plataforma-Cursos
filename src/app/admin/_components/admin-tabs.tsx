
'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserTable } from './user-table';
import { User } from '@/actions/user';
import { CoursesList } from './courses-list';

export function AdminTabs({ users }: { users: User[] }) {
  return (
    <Tabs defaultValue="users" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="users">Gerenciar Usuários</TabsTrigger>
        <TabsTrigger value="courses">Gerenciar Cursos</TabsTrigger>
      </TabsList>
      <TabsContent value="users">
        <UserTable data={users} />
      </TabsContent>
      <TabsContent value="courses">
        <CoursesList />
      </TabsContent>
    </Tabs>
  );
}
