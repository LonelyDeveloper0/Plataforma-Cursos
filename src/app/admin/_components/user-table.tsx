
'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, updateUserRole } from '@/actions/user';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export function UserTable({ data }: { data: User[] }) {
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = React.useState<Record<string, boolean>>({});

  const handleRoleChange = async (uid: string, newRole: 'admin' | 'student') => {
    setIsUpdating(prev => ({ ...prev, [uid]: true }));
    try {
      await updateUserRole(uid, newRole);
      toast({
        title: 'Sucesso!',
        description: `O cargo do usuário foi atualizado para ${newRole}.`,
      });
      // Re-fetch or optimistically update data if needed
      // For simplicity, we can just let the parent component handle re-fetching if necessary
      // or rely on a page refresh for the data to be updated.
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erro ao atualizar',
        description: 'Não foi possível alterar o cargo do usuário.',
      });
    } finally {
      setIsUpdating(prev => ({ ...prev, [uid]: false }));
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: 'displayName',
      header: 'Nome',
      cell: ({ row }) => <div>{row.getValue('displayName') || 'Não informado'}</div>,
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Cargo',
      cell: ({ row }) => {
        const user = row.original;
        const updating = isUpdating[user.uid];

        return (
          <div className="flex items-center gap-2">
            {updating && <Loader2 className="h-4 w-4 animate-spin" />}
            <Select
              defaultValue={user.role || 'student'}
              onValueChange={(value) => handleRoleChange(user.uid, value as 'admin' | 'student')}
              disabled={updating}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Selecione um cargo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Aluno</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
      },
    },
    {
      accessorKey: 'creationTime',
      header: 'Membro Desde',
      cell: ({ row }) => {
        const date = new Date(row.getValue('creationTime'));
        return <div>{date.toLocaleDateString('pt-BR')}</div>;
      },
    },
  ];

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciamento de Usuários</CardTitle>
        <div className="pt-4">
          <Input
            placeholder="Filtrar por email..."
            value={(table.getColumn('email')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn('email')?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    Nenhum resultado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
