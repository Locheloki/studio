
'use client';

import { useState, useTransition, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';
import { doc } from 'firebase/firestore';

import type { Student, UserRole } from '@/lib/types';
import { genders, programs, yearLevels, visitReasons } from '@/lib/types';
import { deleteStudentAndVisits, bulkUpdateStudents, bulkDeleteStudents } from '@/lib/data';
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
import { X, Search, MoreHorizontal, Trash2 } from 'lucide-react';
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
  const [isBulkDeleteAlertOpen, setIsBulkDeleteAlertOpen] = useState(false);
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
        await bulkUpdateStudents(firestore, selectedIds, { [field]: value as any });
        toast({ title: 'Success', description: `Updated ${selectedIds.length} records.` });
        setSelectedIds([]);
      } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Bulk update failed.' });
      }
    });
  };

  const handleBulkDelete = () => {
    if (!firestore || selectedIds.length === 0) return;
    startTransition(async () => {
      try {
        await bulkDeleteStudents(firestore, selectedIds);
        toast({ title: 'Success', description: `Permanently deleted ${selectedIds.length} records.` });
        setSelectedIds([]);
        setIsBulkDeleteAlertOpen(false);
      } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Bulk deletion failed.' });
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
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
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
              <FilterSelect
                placeholder="Gender"
                value={searchParams.get('gender') || 'all'}
                onValueChange={(v) => handleFilterChange('gender', v)}
                items={genders}
              />
              <FilterSelect
                placeholder="Last Reason"
                value={searchParams.get('reason') || 'all'}
                onValueChange={(v) => handleFilterChange('reason', v)}
                items={visitReasons}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {hasFilters && (
                  <Button variant="outline" size="sm" onClick={() => replace(pathname)} className="h-8">
                    <X className="mr-2 h-3 w-3" /> Clear Filters
                  </Button>
                )}
                {selectedIds.length > 0 && !isSupervisor && (
                  <div className="flex items-center gap-2 bg-secondary/30 px-3 py-1 rounded-md border text-xs">
                    <span className="font-semibold">{selectedIds.length} selected</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="ghost" className="h-7 px-2">Bulk Actions</Button>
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
                        {isAdmin && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive font-medium" 
                              onClick={() => setIsBulkDeleteAlertOpen(true)}
                            >
                              <Trash2 className="mr-2 h-3.5 w-3.5" />
                              Delete Selected
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            </div>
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
              <TableHead>Student Details</TableHead>
              <TableHead className="hidden lg:table-cell">Gender</TableHead>
              <TableHead className="hidden lg:table-cell">Program/Year</TableHead>
              <TableHead className="hidden md:table-cell">Last Reason</TableHead>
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
                      <Avatar className="h-9 w-9 border">
                        <AvatarImage src={student.avatarUrl} alt={student.name} />
                        <AvatarFallback className="text-xs">{student.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-sm leading-none mb-1">{student.name}</div>
                        <div className="text-[10px] font-mono text-muted-foreground">{student.studentId}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className="text-xs">{student.gender}</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex flex-col gap-1">
                      <Badge variant="secondary" className="text-[9px] w-fit px-1.5">{student.program}</Badge>
                      <span className="text-[10px] text-muted-foreground">{student.yearLevel}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-xs font-medium">{student.lastReason || 'None'}</span>
                  </TableCell>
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
              <TableRow><TableCell colSpan={6} className="text-center h-24 text-muted-foreground italic">No student records found matches your criteria.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Individual Delete Alert */}
      <AlertDialog open={!!studentToDelete} onOpenChange={(o) => !o && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanent Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{studentToDelete?.name}</strong>? This will also remove all clinic visits associated with this student.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
              Delete Record
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Alert */}
      <AlertDialog open={isBulkDeleteAlertOpen} onOpenChange={setIsBulkDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Bulk Deletion Warning
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to permanently delete <strong>{selectedIds.length}</strong> selected student records and all their associated visit history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
              Delete {selectedIds.length} Records
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FilterSelect({ placeholder, value, onValueChange, items }: { placeholder: string, value: string, onValueChange: (v: string) => void, items: readonly string[] }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-10"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {placeholder}s</SelectItem>
        {items.map((i) => (<SelectItem key={i} value={i}>{i}</SelectItem>))}
      </SelectContent>
    </Select>
  );
}
