import { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, Search, CreditCard, Banknote, Receipt, X, History, Upload, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { getMenuItems, addMenuItem, deleteMenuItem, getOrders, addOrder, createPOSOrder } from '../lib/api';
import type { MenuItem as ApiMenuItem, Order as ApiOrder } from '../lib/api';

type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
};

type CartItem = MenuItem & {
  quantity: number;
};

type Order = {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'Card' | 'Cash';
  timestamp: Date;
};

const initialMenuItems: MenuItem[] = [
  { id: '1', name: 'Grilled Chicken', category: 'Main', price: 15.00 },
  { id: '2', name: 'Beef Burger', category: 'Main', price: 12.50 },
  { id: '3', name: 'Margherita Pizza', category: 'Main', price: 16.00 },
  { id: '4', name: 'Fish & Chips', category: 'Main', price: 14.50 },
  { id: '5', name: 'Caesar Salad', category: 'Appetizer', price: 8.50 },
  { id: '6', name: 'French Fries', category: 'Appetizer', price: 5.00 },
  { id: '7', name: 'Onion Rings', category: 'Appetizer', price: 6.00 },
  { id: '8', name: 'Coca Cola', category: 'Beverage', price: 3.00 },
  { id: '9', name: 'Orange Juice', category: 'Beverage', price: 4.50 },
  { id: '10', name: 'Coffee', category: 'Beverage', price: 3.50 },
  { id: '11', name: 'Chocolate Cake', category: 'Dessert', price: 7.50 },
  { id: '12', name: 'Ice Cream', category: 'Dessert', price: 5.50 },
];

export function PointOfSale() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Main');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemImage, setNewItemImage] = useState('');
  const [splitBy, setSplitBy] = useState(1);

  const categories = ['All', 'Main', 'Appetizer', 'Beverage', 'Dessert'];

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(0, item.quantity + delta) }
        : item
    ).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const handleCheckout = () => {
    setIsCheckoutOpen(true);
  };

  const completeOrder = async (paymentMethod: 'Card' | 'Cash') => {
    try {
      const orderData = {
        items: cart,
        subtotal,
        tax,
        total,
        payment_method: paymentMethod,
      };
      
      // Save to POS backend
      try {
        const { data: savedOrder, receipt } = await createPOSOrder(orderData);
        
        // Add to order history
        const newOrder: Order = {
          id: savedOrder.id,
          items: savedOrder.items,
          subtotal: savedOrder.subtotal,
          tax: savedOrder.tax,
          total: savedOrder.total,
          paymentMethod: savedOrder.payment_method as 'Card' | 'Cash',
          timestamp: new Date(savedOrder.created_at),
        };
        setOrderHistory([newOrder, ...orderHistory]);
        
        // Show receipt
        console.log('Receipt:', receipt);
      } catch (error) {
        // Fall back to local state if backend fails
        console.error('POS error, using local state:', error);
        const newOrder: Order = {
          id: Date.now().toString(),
          items: cart,
          subtotal,
          tax,
          total,
          paymentMethod,
          timestamp: new Date(),
        };
        setOrderHistory([newOrder, ...orderHistory]);
      }
      
      // Reset cart and close dialog
      setCart([]);
      setSplitBy(1);
      setIsCheckoutOpen(false);
      alert('Order completed successfully!');
    } catch (error) {
      console.error('Error completing order:', error);
      alert('Failed to complete order. Please try again.');
    }
  };

  const addItem = async () => {
    try {
      const newItem = {
        name: newItemName,
        category: newItemCategory,
        price: parseFloat(newItemPrice),
        image: newItemImage || undefined,
      };
      
      // Try to save to Supabase, fall back to local state
      try {
        const savedItem = await addMenuItem(newItem);
        
        // Refresh menu items from Supabase
        const items = await getMenuItems();
        if (items && items.length > 0) {
          setMenuItems(items);
        }
      } catch (supabaseError) {
        // Supabase not configured, use local state
        const localItem: MenuItem = {
          id: Date.now().toString(),
          ...newItem,
        };
        setMenuItems([...menuItems, localItem]);
      }
      
      setIsAddItemOpen(false);
      setNewItemName('');
      setNewItemCategory('Main');
      setNewItemPrice('');
      setNewItemImage('');
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add item. Please try again.');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItemImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteMenuItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // Try to delete from Supabase, fall back to local state
      try {
        await deleteMenuItem(id);
        
        // Refresh menu items from Supabase
        const items = await getMenuItems();
        if (items && items.length > 0) {
          setMenuItems(items);
        }
      } catch (supabaseError) {
        // Supabase not configured, use local state
        setMenuItems(menuItems.filter(item => item.id !== id));
      }
      
      // Also remove from cart if it exists
      setCart(cart.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item. Please try again.');
    }
  };

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const items = await getMenuItems();
        console.log('Fetched menu items:', items);
        if (items && items.length > 0) {
          setMenuItems(items);
        } else {
          console.warn('No menu items returned from API, using defaults');
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
        // Use default items on error
      }
    };
    fetchMenuItems();
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const orders = await getOrders();
        console.log('Fetched orders:', orders);
        if (orders && orders.length > 0) {
          const formattedOrders = orders.map(order => ({
            id: order.id,
            items: Array.isArray(order.items) ? order.items : [],
            subtotal: order.subtotal || 0,
            tax: order.tax || 0,
            total: order.total || 0,
            paymentMethod: (order.payment_method || 'Cash') as 'Card' | 'Cash',
            timestamp: new Date(order.created_at || new Date()),
          }));
          setOrderHistory(formattedOrders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        // Continue without order history on error
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2>Point of Sale</h2>
        <p className="text-gray-600 mt-1">Process orders and manage transactions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Add Item */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => setIsAddItemOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="w-full justify-start overflow-x-auto">
              {categories.map(category => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredItems.map(item => (
              <Card
                key={item.id}
                className="cursor-pointer hover:shadow-lg transition-shadow relative group"
                onClick={() => addToCart(item)}
              >
                <CardContent className="pt-6">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    onClick={(e) => handleDeleteMenuItem(item.id, e)}
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </Button>
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl">🍽️</span>
                    )}
                  </div>
                  <p className="line-clamp-1">{item.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-orange-600">₱{item.price.toFixed(2)}</p>
                    <Badge variant="outline" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cart Section */}
        <div className="space-y-4">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Current Order</CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Receipt className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No items in cart</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Cart Items */}
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center justify-between gap-2 pb-3 border-b">
                        <div className="flex-1">
                          <p className="text-sm">{item.name}</p>
                          <p className="text-sm text-gray-600">₱{item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="space-y-2 pt-4 border-t">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>₱{subtotal.toFixed(2)}</span>
                    </div>
                    
                    {/* Split Bill Section */}
                    <div className="bg-blue-50 p-3 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Split Bill</Label>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0"
                            onClick={() => setSplitBy(Math.max(1, splitBy - 1))}
                            disabled={splitBy <= 1}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="text-sm w-12 text-center">{splitBy} {splitBy === 1 ? 'person' : 'people'}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0"
                            onClick={() => setSplitBy(splitBy + 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      {splitBy > 1 && (
                        <div className="flex justify-between text-sm pt-2 border-t border-blue-200">
                          <span className="text-gray-600">Per Person</span>
                          <span className="text-blue-600">₱{(total / splitBy).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax (10%)</span>
                      <span>₱{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span>Total</span>
                      <span className="text-orange-600">₱{total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-orange-600 hover:bg-orange-700">
                        <CreditCard className="w-4 h-4 mr-2" />
                        Checkout
                      </Button>
                    </DialogTrigger>
                    <DialogContent aria-describedby={undefined}>
                      <DialogHeader>
                        <DialogTitle>Complete Payment</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Items</span>
                            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Subtotal</span>
                            <span>₱{subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Tax</span>
                            <span>₱{tax.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between pt-2 border-t">
                            <span>Total</span>
                            <span className="text-orange-600">₱{total.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Button
                            className="w-full bg-orange-600 hover:bg-orange-700"
                            onClick={() => completeOrder('Card')}
                          >
                            <CreditCard className="w-4 h-4 mr-2" />
                            Pay with Card
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => completeOrder('Cash')}
                          >
                            <Banknote className="w-4 h-4 mr-2" />
                            Pay with Cash
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setCart([])}
                  >
                    Clear Cart
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Item Dialog */}
      <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
        <DialogContent className="max-w-md max-h-[90vh] flex flex-col" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto flex-1">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Item name"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={newItemCategory}
                onValueChange={setNewItemCategory}
              >
                <SelectTrigger>
                  <SelectValue>{newItemCategory}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categories.filter(c => c !== 'All').map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Price (₱)</Label>
              <Input
                type="number"
                step="0.01"
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Product Image</Label>
              <div className="space-y-3">
                {newItemImage && (
                  <div className="relative w-32 h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-orange-200">
                    <img 
                      src={newItemImage} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute top-1 right-1 h-6 w-6 p-0"
                      onClick={() => setNewItemImage('')}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                )}
                {!newItemImage && (
                  <>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block">
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center cursor-pointer hover:border-orange-400 transition-colors">
                            <Upload className="w-6 h-6 mx-auto mb-1 text-gray-400" />
                            <p className="text-xs text-gray-600">Upload Image</p>
                          </div>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-white px-2 text-gray-500">Or enter URL</span>
                      </div>
                    </div>
                    <Input
                      type="text"
                      value={newItemImage}
                      onChange={(e) => setNewItemImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-3 pt-4 border-t">
            <Button
              className="w-full bg-orange-600 hover:bg-orange-700"
              onClick={addItem}
              disabled={!newItemName || !newItemPrice}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setIsAddItemOpen(false);
                setNewItemName('');
                setNewItemCategory('Main');
                setNewItemPrice('');
                setNewItemImage('');
              }}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order History Dialog */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Order History</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {orderHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No orders yet</p>
              </div>
            ) : (
              orderHistory.map(order => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Order {order.id}</CardTitle>
                      <Badge variant="outline">{order.paymentMethod}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {order.timestamp.toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {order.items.map(item => (
                        <div key={item.id} className="flex items-center justify-between gap-2 pb-3 border-b last:border-b-0">
                          <div className="flex-1">
                            <p className="text-sm">{item.name}</p>
                            <p className="text-sm text-gray-600">₱{item.price.toFixed(2)} x {item.quantity}</p>
                          </div>
                          <div>
                            <p className="text-sm">₱{(item.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className="space-y-2 pt-4 border-t mt-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal</span>
                        <span>₱{order.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Tax (10%)</span>
                        <span>₱{order.tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t">
                        <span>Total</span>
                        <span className="text-orange-600">₱{order.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setIsHistoryOpen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* History Button */}
      <Button
        className="bg-gray-600 hover:bg-gray-700"
        onClick={() => setIsHistoryOpen(true)}
      >
        <History className="w-4 h-4 mr-2" />
        Order History
      </Button>
    </div>
  );
}