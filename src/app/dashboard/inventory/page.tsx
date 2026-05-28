
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { addInventoryItem, updateInventoryItem, deleteInventoryItem } from '@/lib/data';
import type { InventoryItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, Trash2, Edit2, Loader2, AlertTriangle, Pill } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';

export default function InventoryPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const inventoryQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, 'inventory'), orderBy('name')) : null, [firestore]
  );
  const { data: inventory, isLoading } = useCollection<InventoryItem>(inventoryQuery);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Medicine',
    quantity: 0,
    unit: 'pcs',
    minThreshold: 10
  });

  const handleSubmit = async () => {
    if (!firestore) return;
    setLoading(true);
    try {
      if (editingItem) {
        await updateInventoryItem(firestore, editingItem.id, formData);
        toast({ title: 'Success', description: 'Item updated.' });
      } else {
        await addInventoryItem(firestore, formData);
        toast({ title: 'Success', description: 'Item added to inventory.' });
      }
      setIsDialogOpen(false);
      setEditingItem(null);
      setFormData({ name: '', category: 'Medicine', quantity: 0, unit: 'pcs', minThreshold: 10 });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Action failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    try {
        await deleteInventoryItem(firestore, id);
        toast({ title: 'Deleted', description: 'Item removed from inventory.' });
    } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: 'Delete failed.' });
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        minThreshold: item.minThreshold
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Clinic Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage medicine and medical supplies.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(o) => { setIsDialogOpen(o); if(!o) setEditingItem(null); }}>
          <DialogTrigger asChild>
            <Button className="font-medium"><Plus className="mr-2 h-4 w-4" /> Add Item</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingItem ? 'Edit Item' : 'Add New Supply'}</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Item Name</Label>
                <Input id="name" value={formData.name} onChange={e => setFormData(p => ({...p, name: e.target.value}))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Quantity</Label>
                  <Input type="number" value={formData.quantity} onChange={e => setFormData(p => ({...p, quantity: parseInt(e.target.value) || 0}))} />
                </div>
                <div className="grid gap-2">
                  <Label>Unit</Label>
                  <Input placeholder="pcs, boxes, ml" value={formData.unit} onChange={e => setFormData(p => ({...p, unit: e.target.value}))} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Low Stock Alert Threshold</Label>
                <Input type="number" value={formData.minThreshold} onChange={e => setFormData(p => ({...p, minThreshold: parseInt(e.target.value) || 0}))} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSubmit} disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editingItem ? 'Save Changes' : 'Add to Inventory'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead>Stock Level</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="h-8 w-8 animate-spin mx-auto opacity-20" /></TableCell></TableRow>
                        ) : inventory?.length ? (
                            inventory.map(item => {
                                const isLow = item.quantity <= item.minThreshold;
                                return (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-secondary rounded-lg"><Pill className="h-4 w-4 text-primary" /></div>
                                                <div className="font-bold">{item.name}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono">{item.quantity} {item.unit}</TableCell>
                                        <TableCell>
                                            {isLow ? (
                                                <Badge variant="destructive" className="flex items-center gap-1 w-fit"><AlertTriangle className="h-3 w-3" /> Low Stock</Badge>
                                            ) : (
                                                <Badge variant="secondary" className="w-fit">In Stock</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(item)}><Edit2 className="h-3.5 w-3.5" /></Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        ) : (
                            <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">No inventory records found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Supply Health</CardTitle>
                <CardDescription>Critical item alerts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {inventory?.filter(i => i.quantity <= i.minThreshold).map(item => (
                    <div key={item.id} className="p-3 border-l-4 border-destructive bg-destructive/5 rounded-r-lg space-y-1">
                        <p className="text-sm font-bold">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Only {item.quantity} left. Threshold: {item.minThreshold}</p>
                    </div>
                ))}
                {!inventory?.some(i => i.quantity <= i.minThreshold) && (
                    <div className="text-center py-8 text-muted-foreground">
                        <Package className="h-8 w-8 mx-auto mb-2 opacity-20" />
                        <p className="text-xs">All supplies are currently above minimum levels.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
