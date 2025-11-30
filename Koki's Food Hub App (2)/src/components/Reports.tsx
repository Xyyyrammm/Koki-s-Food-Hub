import { useState } from 'react';
import { Download, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const dailySalesData = [
  { day: 'Mon', sales: 1200, orders: 45, avgOrder: 26.67 },
  { day: 'Tue', sales: 1450, orders: 52, avgOrder: 27.88 },
  { day: 'Wed', sales: 980, orders: 38, avgOrder: 25.79 },
  { day: 'Thu', sales: 1680, orders: 61, avgOrder: 27.54 },
  { day: 'Fri', sales: 2100, orders: 78, avgOrder: 26.92 },
  { day: 'Sat', sales: 2450, orders: 89, avgOrder: 27.53 },
  { day: 'Sun', sales: 2200, orders: 82, avgOrder: 26.83 },
];

const topItems = [
  { name: 'Grilled Chicken', sold: 156, revenue: 2340 },
  { name: 'Beef Burger', sold: 142, revenue: 2130 },
  { name: 'Caesar Salad', sold: 98, revenue: 1176 },
  { name: 'Margherita Pizza', sold: 87, revenue: 1392 },
  { name: 'Fish & Chips', sold: 76, revenue: 1216 },
];

const categoryPerformance = [
  { category: 'Main Dishes', revenue: 12500, orders: 423 },
  { category: 'Beverages', revenue: 4200, orders: 567 },
  { category: 'Desserts', revenue: 3100, orders: 234 },
  { category: 'Appetizers', revenue: 2800, orders: 189 },
];

export function Reports() {
  const [reportPeriod, setReportPeriod] = useState('week');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Sales Reports</h2>
          <p className="text-gray-600 mt-1">Analyze your business performance</p>
        </div>
        <div className="flex gap-3">
          <Select value={reportPeriod} onValueChange={setReportPeriod}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Total Sales</p>
              <p>₱12,260</p>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+15.3%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Total Orders</p>
              <p>445</p>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+8.7%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Average Order</p>
              <p>₱27.24</p>
              <div className="flex items-center gap-1 text-sm text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span>-2.1%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Customers</p>
              <p>378</p>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>+12.5%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Sales Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="sales" fill="#f97316" name="Sales ($)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Volume Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="#f97316" strokeWidth={2} name="Orders" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Items and Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Selling Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topItems.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between pb-3 border-b last:border-b-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                      {index + 1}
                    </div>
                    <div>
                      <p>{item.name}</p>
                      <p className="text-sm text-gray-600">{item.sold} sold</p>
                    </div>
                  </div>
                  <p className="text-green-600">₱{item.revenue.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoryPerformance.map((cat) => (
                <div key={cat.category} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p>{cat.category}</p>
                    <p className="text-green-600">₱{cat.revenue.toFixed(2)}</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full"
                      style={{ width: `${(cat.revenue / 12500) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600">{cat.orders} orders</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Orders</th>
                  <th className="text-left py-3 px-4">Sales</th>
                  <th className="text-left py-3 px-4">Avg Order</th>
                  <th className="text-left py-3 px-4">Change</th>
                </tr>
              </thead>
              <tbody>
                {dailySalesData.map((day, index) => (
                  <tr key={day.day} className="border-b last:border-b-0">
                    <td className="py-3 px-4">{day.day}</td>
                    <td className="py-3 px-4">{day.orders}</td>
                    <td className="py-3 px-4">₱{day.sales.toFixed(2)}</td>
                    <td className="py-3 px-4">₱{day.avgOrder.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={index % 2 === 0 ? 'text-green-600' : 'text-red-600'}>
                        {index % 2 === 0 ? '+' : '-'}{(Math.random() * 10).toFixed(1)}%
                      </span>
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