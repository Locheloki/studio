'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import Link from 'next/link';
import Image from 'next/image';

import type { Student } from '@/lib/types';
import { genders, programs, yearLevels } from '@/lib/types';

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
import { X, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from './ui/badge';

interface RecordsClientProps {
  students: Student[];
}

export function RecordsClient({ students }: RecordsClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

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

  const hasFilters = searchParams.size > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="relative">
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
              value={searchParams.get('program') || ''}
              onValueChange={(value) => handleFilterChange('program', value)}
              items={programs}
            />
            <FilterSelect
              placeholder="Year Level"
              value={searchParams.get('yearLevel') || ''}
              onValueChange={(value) => handleFilterChange('yearLevel', value)}
              items={yearLevels}
            />
            <FilterSelect
              placeholder="Gender"
              value={searchParams.get('gender') || ''}
              onValueChange={(value) => handleFilterChange('gender', value)}
              items={genders}
            />
            {hasFilters && (
              <Button variant="ghost" onClick={clearFilters} className="md:col-span-2 lg:col-span-4">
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
                        <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="person portrait" />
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
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/records/${student.id}`}>View</Link>
                    </Button>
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
    <Select value={value || 'all'} onValueChange={onValueChange}>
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
