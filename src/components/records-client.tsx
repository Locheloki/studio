'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';

import type { Student } from '@/lib/types';
import { genders, programs, yearLevels, visitReasons } from '@/lib/types';
import { deleteStudentAndVisits } from '@/lib/data';
import { useFirestore } from '@/firebase';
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
import { X, Search, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from './ui/badge';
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


interface RecordsClientProps {
  students: (Student & { id: string })[];
}

export function RecordsClient({ students }: RecordsClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [studentToDelete, setStudentToDelete] = useState<(Student & { id: string }) | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set('query', term);
    } else {
      params.delete('query');
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    replace(pathname);
  };

  const handleDelete = () => {
    if (!studentToDelete || !firestore) return;

    startTransition(async () => {
      try {
        await deleteStudentAndVisits(firestore, studentToDelete.id);
        toast({
          title: 'Success',
          description: `Record for ${studentToDelete.name} has been deleted.`,
        });
        setStudentToDelete(null); // Close dialog on success
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to delete student record.',
        });
      }
    });
  };

  const hasFilters = searchParams.size > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end">
            <div className="relative md:col-span-3 lg:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or ID..."
                defaultValue={searchParams.get('query')?.toString()}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <FilterSelect
              placeholder="Program"
              value={searchParams.get('program') || 'all'}
              onValueChange={(value) => handleFilterChange('program', value)}
              items={programs}
            />
            <FilterSelect
              placeholder="Year Level"
              value={searchParams.get('yearLevel') || 'all'}
              onValueChange={(value) => handleFilterChange('yearLevel', value)}
              items={yearLevels}
            />
            <FilterSelect
              placeholder="Gender"
              value={searchParams.get('gender') || 'all'}
              onValueChange={(value) => handleFilterChange('gender', value)}
              items={genders}
            />
             <FilterSelect
              placeholder="Reason"
              value={searchParams.get('reason') || 'all'}
              onValueChange={(value) => handleFilterChange('reason', value)}
              items={visitReasons}
            />
            {hasFilters && (
              <Button variant="ghost" onClick={clearFilters} className="md:col-span-3 lg:col-span-5">
                <X className="mr-2 h-4 w-4" /> Clear All Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Student ID</TableHead>
              <TableHead className="hidden lg:table-cell">Program</TableHead>
              <TableHead className="hidden lg:table-cell">Year</TableHead>
              <TableHead className="hidden md:table-cell">Gender</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length > 0 ? (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={student.avatarUrl} alt={student.name} />
                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{student.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell font-mono">{student.studentId}</TableCell>
                  <TableCell className="hidden lg:table-cell"><Badge variant="secondary">{student.program}</Badge></TableCell>
                  <TableCell className="hidden lg:table-cell">{student.yearLevel}</TableCell>
                  <TableCell className="hidden md:table-cell">{student.gender}</TableCell>
                  <TableCell className="text-right">
                     <div className="flex gap-2 justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/records/${student.id}`}>View</Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => setStudentToDelete(student)} disabled={isPending}>
                            Delete
                        </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24">
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <AlertDialog open={!!studentToDelete} onOpenChange={(open) => !open && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the record for <span className="font-semibold">{studentToDelete?.name}</span> and all of their associated clinic visits. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setStudentToDelete(null)} disabled={isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-destructive hover:bg-destructive/90">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FilterSelect({
  placeholder,
  value,
  onValueChange,
  items,
}: {
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  items: readonly string[];
}) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={`Filter by ${placeholder}`} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {placeholder}s</SelectItem>
        {items.map((item) => (
          <SelectItem key={item} value={item}>
            {item}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
