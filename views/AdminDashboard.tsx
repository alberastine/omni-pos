
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { useStore } from '../store/useStore';
import { getBusinessInsights } from '../services/geminiService';

const AdminDashboard: React.FC = () => {
  const { orders, supplies, products, config } = useStore();
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  // Stats
  const totalSales = orders.reduce((acc, o) => acc + o.total, 0);
  const avgOrder = orders.length ? totalSales / orders.length : 0;
  const lowStock = supplies.filter(s => s.stock <= s.minStock);

  // Chart Data
  const salesByDate = orders.reduce((acc: any, o) => {
    const date = new Date(o.timestamp).toLocaleDateString();
    acc[date] = (acc[date] || 0) + o.total;
    return acc;
  }, {});

  const barData = Object.keys(salesByDate).map(date => ({ date, amount: salesByDate[date] })).slice(-7);

  const productCounts = orders.flatMap(o => o.items).reduce((acc: any, item) => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      acc[prod.name] = (acc[prod.name] || 0) + item.quantity;
    }
    return acc;
  }, {});

  const pieData = Object.keys(productCounts).map(name => ({ name, value: productCounts[name] }));
  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handleGetInsights = async () => {
    setLoadingInsight(true);
    const result = await getBusinessInsights(orders, supplies, products);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
          <p className="text-slate-500 text-sm">Real-time metrics for {config.name}</p>
        </div>
        <button 
          onClick={handleGetInsights}
          disabled={loadingInsight}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
        >
          <i className={`fas ${loadingInsight ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
          <span>{loadingInsight ? 'Analyzing...' : 'Get AI Insights'}</span>
        </button>
      </div>

      {insight && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl relative">
          <button onClick={() => setInsight(null)} className="absolute top-2 right-2 text-indigo-400 hover:text-indigo-600">
            <i className="fas fa-times"></i>
          </button>
          <div className="flex items-start space-x-3">
            <div className="bg-indigo-600 text-white p-2 rounded-lg mt-1">
              <i className="fas fa-robot"></i>
            </div>
            <div>
              <h4 className="font-bold text-indigo-900 mb-1">Gemini Business Report</h4>
              <p className="text-indigo-800 text-sm whitespace-pre-wrap">{insight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`${config.currency}${totalSales.toFixed(2)}`} icon="fa-dollar-sign" color="text-green-600" bg="bg-green-50" />
        <StatCard title="Total Orders" value={orders.length.toString()} icon="fa-shopping-cart" color="text-blue-600" bg="bg-blue-50" />
        <StatCard title="Average Ticket" value={`${config.currency}${avgOrder.toFixed(2)}`} icon="fa-ticket-alt" color="text-orange-600" bg="bg-orange-50" />
        <StatCard title="Low Stock Items" value={lowStock.length.toString()} icon="fa-exclamation-triangle" color="text-red-600" bg="bg-red-50" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border">
          <h3 className="font-bold mb-6 text-slate-700">Sales Trend (Last 7 Days)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="amount" fill={config.themeColor} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border">
          <h3 className="font-bold mb-6 text-slate-700">Popular Products</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Stock Table */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="p-4 border-b bg-slate-50">
            <h3 className="font-bold text-red-600">Low Stock Alerts</h3>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500">
                <th className="p-4 font-medium">Item Name</th>
                <th className="p-4 font-medium">Current Stock</th>
                <th className="p-4 font-medium">Threshold</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {lowStock.map(s => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium">{s.name}</td>
                  <td className="p-4">{s.stock} {s.unit}</td>
                  <td className="p-4">{s.minStock} {s.unit}</td>
                  <td className="p-4">
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase">Critical</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon, color, bg }: any) => (
  <div className="bg-white p-6 rounded-xl border flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${bg} ${color}`}>
      <i className={`fas ${icon} text-xl`}></i>
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  </div>
);

export default AdminDashboard;
