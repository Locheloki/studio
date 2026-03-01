
'use client';

import { useState, useTransition, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';

import type { Student, UserRole } from '@/lib/types';
import { genders, programs, yearLevels, visitReasons } from '@/lib/types';
import { deleteStudentAndVisits, bulkUpdateStudents } from '@/lib/data';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Search, Loader2, MoreHorizontal, CheckSquare, Square } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface RecordsClientProps {
  students: (Student & { id: string })[];
}

export function RecordsClient({ students }: RecordsClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user } = useUser();

  const userRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc<{ role: UserRole }>(userRef);

  const [studentToDelete, setStudentToDelete] = useState<(Student & { id: string }) | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const isAdmin = userData?.role === 'Admin';
  const isSupervisor = userData?.role === 'Supervisor';

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    term ? params.set('query', term) : params.delete('query');
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    value && value !== 'all' ? params.set(key, value) : params.delete(key);
    replace(`${pathname}?${params.toString()}`);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    setSelectedIds(prev => prev.length === students.length ? [] : students.map(s => s.id));
  };

  const handleBulkUpdate = (field: 'program' | 'yearLevel', value: string) => {
    if (!firestore || selectedIds.length === 0) return;
    startTransition(async () => {
      try {
        await bulkUpdateStudents(firestore, selectedIds, { [field]: value });
        toast({ title: 'Success', description: `Updated ${selectedIds.length} records.` });
        setSelectedIds([]);
      } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Bulk update failed.' });
      }
    });
  };

  const handleDelete = () => {
    if (!studentToDelete || !firestore) return;
    startTransition(async () => {
      try {
        await deleteStudentAndVisits(firestore, studentToDelete.id);
        toast({ title: 'Success', description: `Deleted ${studentToDelete.name}.` });
        setStudentToDelete(null);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Deletion failed.' });
      }
    });
  };

  const hasFilters = searchParams.size > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-end">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  defaultValue={searchParams.get('query')?.toString()}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <FilterSelect
                placeholder="Program"
                value={searchParams.get('program') || 'all'}
                onValueChange={(v) => handleFilterChange('program', v)}
                items={programs}
              />
              <FilterSelect
                placeholder="Year"
                value={searchParams.get('yearLevel') || 'all'}
                onValueChange={(v) => handleFilterChange('yearLevel', v)}
                items={yearLevels}
              />
              {hasFilters && (
                <Button variant="ghost" onClick={() => replace(pathname)} className="h-10">
                  <X className="mr-2 h-4 w-4" /> Clear
                </Button>
              )}
            </div>

            {selectedIds.length > 0 && !isSupervisor && (
              <div className="flex items-center gap-2 bg-secondary/50 p-2 rounded-lg border">
                <span className="text-xs font-medium px-2">{selectedIds.length} selected</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="outline">Bulk Actions</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Update Program</DropdownMenuLabel>
                    {programs.map(p => (
                      <DropdownMenuItem key={p} onClick={() => handleBulkUpdate('program', p)}>{p}</DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Update Year</DropdownMenuLabel>
                    {yearLevels.map(y => (
                      <DropdownMenuItem key={y} onClick={() => handleBulkUpdate('yearLevel', y)}>{y}</DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox checked={selectedIds.length === students.length && students.length > 0} onCheckedChange={toggleAll} />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">ID</TableHead>
              <TableHead className="hidden lg:table-cell">Program</TableHead>
              <TableHead className="hidden lg:table-cell">Year</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length > 0 ? (
              students.map((student) => (
                <TableRow key={student.id} data-state={selectedIds.includes(student.id) ? 'selected' : ''}>
                  <TableCell>
                    <Checkbox checked={selectedIds.includes(student.id)} onCheckedChange={() => toggleSelect(student.id)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={student.avatarUrl} alt={student.name} />
                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium text-sm">{student.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell font-mono text-xs">{student.studentId}</TableCell>
                  <TableCell className="hidden lg:table-cell"><Badge variant="secondary" className="text-[10px]">{student.program}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell text-xs">{student.yearLevel}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/records/${student.id}`}>View Profile</Link>
                        </DropdownMenuItem>
                        {isAdmin && (
                          <DropdownMenuItem className="text-destructive" onClick={() => setStudentToDelete(student)}>
                            Delete Record
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={6} className="text-center h-24">No students found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <AlertDialog open={!!studentToDelete} onOpenChange={(o) => !o && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>Delete record for {studentToDelete?.name}. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FilterSelect({ placeholder, value, onValueChange, items }: { placeholder: string, value: string, onValueChange: (v: string) => void, items: readonly string[] }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {placeholder}s</SelectItem>
        {items.map((i) => (<SelectItem key={i} value={i}>{i}</SelectItem>))}
      </SelectContent>
    </Select>
  );
}
