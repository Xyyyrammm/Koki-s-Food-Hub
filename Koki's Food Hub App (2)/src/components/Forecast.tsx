import { TrendingUp, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';
import { Badge } from './ui/badge';

const forecastData = [
  { date: 'Week 1', actual: 5200, predicted: 5100, lower: 4800, upper: 5400 },
  { date: 'Week 2', actual: 5400, predicted: 5350, lower: 5000, upper: 5700 },
  { date: 'Week 3', actual: 5100, predicted: 5200, lower: 4850, upper: 5550 },
  { date: 'Week 4', actual: 5800, predicted: 5750, lower: 5400, upper: 6100 },
  { date: 'Week 5', actual: null, predicted: 6100, lower: 5700, upper: 6500 },
  { date: 'Week 6', actual: null, predicted: 6350, lower: 5900, upper: 6800 },
  { date: 'Week 7', actual: null, predicted: 6200, lower: 5750, upper: 6650 },
  { date: 'Week 8', actual: null, predicted: 6500, lower: 6000, upper: 7000 },
];

const demandForecast = [
  { item: 'Grilled Chicken', current: 156, predicted: 178, change: 14.1 },
  { item: 'Beef Burger', current: 142, predicted: 165, change: 16.2 },
  { item: 'Caesar Salad', current: 98, predicted: 105, change: 7.1 },
  { item: 'Margherita Pizza', current: 87, predicted: 82, change: -5.7 },
  { item: 'Fish & Chips', current: 76, predicted: 92, change: 21.1 },
];

const seasonalTrends = [
  { month: 'Jul', sales: 18500 },
  { month: 'Aug', sales: 19200 },
  { month: 'Sep', sales: 17800 },
  { month: 'Oct', sales: 16900 },
  { month: 'Nov', sales: 18100 },
  { month: 'Dec', sales: 22400 },
  { month: 'Jan', sales: 15200 },
  { month: 'Feb', sales: 16800 },
];

const inventoryRecommendations = [
  { item: 'Chicken Breast', action: 'Increase', quantity: '25kg', reason: 'High demand expected' },
  { item: 'Tomatoes', action: 'Critical', quantity: '40kg', reason: 'Below reorder level' },
  { item: 'Rice', action: 'Maintain', quantity: 'Current', reason: 'Optimal stock level' },
  { item: 'Cheese', action: 'Increase', quantity: '15kg', reason: 'Seasonal peak approaching' },
];

export function Forecast() {
  return (
    <div className="space-y-6">
      <div>
        <h2>Sales Forecast & Analytics</h2>
        <p className="text-gray-600 mt-1">Predictive insights for better planning</p>
      </div>

      {/* Forecast Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">Next Week Sales</p>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p>₱6,100</p>
              <p className="text-sm text-green-600">+5.2% increase expected</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">Forecast Accuracy</p>
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <p>94.2%</p>
              <p className="text-sm text-blue-600">High confidence</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">Peak Day</p>
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <p>Saturday</p>
              <p className="text-sm text-orange-600">Expected: 89 orders</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Forecast Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Prediction (Next 8 Weeks)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="upper"
                stackId="1"
                stroke="none"
                fill="#fed7aa"
                name="Upper Bound"
              />
              <Area
                type="monotone"
                dataKey="lower"
                stackId="2"
                stroke="none"
                fill="#fed7aa"
                name="Lower Bound"
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#059669"
                strokeWidth={2}
                name="Actual Sales"
                dot={{ fill: '#059669' }}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="#f97316"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Predicted Sales"
                dot={{ fill: '#f97316' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Demand Forecast and Seasonal Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Item Demand Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {demandForecast.map((item) => (
                <div key={item.item} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p>{item.item}</p>
                    <Badge
                      className={
                        item.change > 10
                          ? 'bg-green-100 text-green-700'
                          : item.change < 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }
                    >
                      {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Current: {item.current} units</span>
                    <span>Predicted: {item.predicted} units</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full transition-all"
                      style={{ width: `${(item.predicted / 180) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Seasonal Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={seasonalTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Smart Inventory Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inventoryRecommendations.map((rec) => (
              <div
                key={rec.item}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  rec.action === 'Critical'
                    ? 'bg-red-50 border-red-200'
                    : rec.action === 'Increase'
                    ? 'bg-orange-50 border-orange-200'
                    : 'bg-green-50 border-green-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {rec.action === 'Critical' ? (
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  ) : rec.action === 'Increase' ? (
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                  <div>
                    <p>{rec.item}</p>
                    <p className="text-sm text-gray-600">{rec.reason}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    className={
                      rec.action === 'Critical'
                        ? 'bg-red-600'
                        : rec.action === 'Increase'
                        ? 'bg-orange-600'
                        : 'bg-green-600'
                    }
                  >
                    {rec.action}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-1">{rec.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}