import { DollarSign, ShoppingBag, TrendingUp, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const salesData = [
  { month: 'Jan', sales: 4500 },
  { month: 'Feb', sales: 5200 },
  { month: 'Mar', sales: 4800 },
  { month: 'Apr', sales: 6100 },
  { month: 'May', sales: 7200 },
  { month: 'Jun', sales: 6800 },
];

const categoryData = [
  { name: 'Main Dishes', value: 45 },
  { name: 'Beverages', value: 25 },
  { name: 'Desserts', value: 15 },
  { name: 'Appetizers', value: 15 },
];

const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa'];

export function Dashboard() {
  const stats = [
    { title: 'Total Revenue', value: '₱34,800', change: '+12.5%', icon: DollarSign, color: 'text-green-600' },
    { title: 'Orders Today', value: '156', change: '+8.2%', icon: ShoppingBag, color: 'text-blue-600' },
    { title: 'Avg Order Value', value: '₱45.20', change: '+3.1%', icon: TrendingUp, color: 'text-purple-600' },
    { title: 'Active Customers', value: '1,234', change: '+18.7%', icon: Users, color: 'text-orange-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2>Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.title}</p>
                    <p className="mt-2">{stat.value}</p>
                    <p className={`text-sm mt-1 ${stat.color}`}>{stat.change}</p>
                  </div>
                  <div className={`p-3 rounded-full bg-gray-100 ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#f97316" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { id: '#1234', customer: 'John Doe', items: 3, total: '₱45.50', status: 'Completed' },
              { id: '#1235', customer: 'Jane Smith', items: 2, total: '₱32.00', status: 'Processing' },
              { id: '#1236', customer: 'Mike Johnson', items: 5, total: '₱68.90', status: 'Completed' },
              { id: '#1237', customer: 'Sarah Williams', items: 1, total: '₱15.50', status: 'Pending' },
            ].map((order) => (
              <div key={order.id} className="flex items-center justify-between py-3 border-b last:border-b-0">
                <div>
                  <p>{order.id}</p>
                  <p className="text-sm text-gray-600">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p>{order.total}</p>
                  <p className="text-sm text-gray-600">{order.items} items</p>
                </div>
                <div>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    order.status === 'Completed' ? 'bg-green-100 text-green-700' :
                    order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}