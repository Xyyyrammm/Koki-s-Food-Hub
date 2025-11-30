import { useState } from 'react';
import { Plus, Search, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';

type InventoryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  price: number;
  supplier: string;
};

const initialInventory: InventoryItem[] = [
  { id: '1', name: 'Chicken Breast', category: 'Meat', quantity: 45, unit: 'kg', reorderLevel: 20, price: 12.50, supplier: 'Fresh Meats Co.' },
  { id: '2', name: 'Tomatoes', category: 'Vegetables', quantity: 15, unit: 'kg', reorderLevel: 25, price: 3.20, supplier: 'Local Farms' },
  { id: '3', name: 'Rice', category: 'Grains', quantity: 80, unit: 'kg', reorderLevel: 30, price: 2.50, supplier: 'Grain Suppliers' },
  { id: '4', name: 'Olive Oil', category: 'Oils', quantity: 12, unit: 'L', reorderLevel: 15, price: 18.00, supplier: 'Premium Oils Ltd' },
  { id: '5', name: 'Onions', category: 'Vegetables', quantity: 35, unit: 'kg', reorderLevel: 20, price: 1.80, supplier: 'Local Farms' },
  { id: '6', name: 'Cheese', category: 'Dairy', quantity: 8, unit: 'kg', reorderLevel: 10, price: 15.50, supplier: 'Dairy Products Inc' },
  { id: '7', name: 'Pasta', category: 'Grains', quantity: 50, unit: 'kg', reorderLevel: 25, price: 4.20, supplier: 'Grain Suppliers' },
  { id: '8', name: 'Ground Beef', category: 'Meat', quantity: 28, unit: 'kg', reorderLevel: 15, price: 14.00, supplier: 'Fresh Meats Co.' },
];

export function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({});

  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = inventory.filter(item => item.quantity <= item.reorderLevel);

  const handleAddItem = () => {
    if (newItem.name && newItem.quantity) {
      const item: InventoryItem = {
        id: String(inventory.length + 1),
        name: newItem.name,
        category: newItem.category || 'Other',
        quantity: newItem.quantity,
        unit: newItem.unit || 'units',
        reorderLevel: newItem.reorderLevel || 10,
        price: newItem.price || 0,
        supplier: newItem.supplier || 'N/A',
      };
      setInventory([...inventory, item]);
      setNewItem({});
      setIsAddDialogOpen(false);
    }
  };

  const handleDeleteItem = (id: string) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Inventory Management</h2>
          <p className="text-gray-600 mt-1">Track and manage your stock levels</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-600 hover:bg-orange-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>Item Name</Label>
                <Input
                  value={newItem.name || ''}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Enter item name"
                />
              </div>
              <div>
                <Label>Category</Label>
                <Input
                  value={newItem.category || ''}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  placeholder="Enter category"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    value={newItem.quantity || ''}
                    onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input
                    value={newItem.unit || ''}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    placeholder="kg, L, units"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Price per Unit</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newItem.price || ''}
                    onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label>Reorder Level</Label>
                  <Input
                    type="number"
                    value={newItem.reorderLevel || ''}
                    onChange={(e) => setNewItem({ ...newItem, reorderLevel: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <Label>Supplier</Label>
                <Input
                  value={newItem.supplier || ''}
                  onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                  placeholder="Enter supplier name"
                />
              </div>
              <Button onClick={handleAddItem} className="w-full bg-orange-600 hover:bg-orange-700">
                Add Item
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <p className="text-orange-900">Low Stock Alert</p>
                <p className="text-sm text-orange-700 mt-1">
                  {lowStockItems.length} item{lowStockItems.length > 1 ? 's' : ''} need reordering: {lowStockItems.map(item => item.name).join(', ')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search inventory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Item Name</th>
                  <th className="text-left py-3 px-4">Category</th>
                  <th className="text-left py-3 px-4">Quantity</th>
                  <th className="text-left py-3 px-4">Unit Price</th>
                  <th className="text-left py-3 px-4">Supplier</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="py-3 px-4">{item.name}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{item.category}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-4">₱{item.price.toFixed(2)}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{item.supplier}</td>
                    <td className="py-3 px-4">
                      {item.quantity <= item.reorderLevel ? (
                        <Badge variant="destructive">Low Stock</Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-700">In Stock</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}