
import React, { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { Role } from './types';
import Layout from './components/Layout';
import AdminDashboard from './views/AdminDashboard';
import CashierPOS from './views/CashierPOS';
import ShiftManager from './views/ShiftManager';

const App: React.FC = () => {
  const store = useStore();
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const handleHashChange = () => setCurrentPath(window.location.hash || '#/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (store.login(loginData.username, loginData.password)) {
      setLoginError('');
      setLoginData({ username: '', password: '' });
      // Redirect after login
      const user = store.users.find(u => u.username === loginData.username);
      window.location.hash = user?.role === Role.ADMIN ? '#/admin' : '#/cashier';
    } else {
      setLoginError('Invalid credentials. Please try again.');
    }
  };

  if (!store.currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle_at_50%_50%,_rgba(79,70,229,0.4),_transparent_70%)]"></div>
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-300">
          <div className="p-12">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-bold text-indigo-600 mb-2">{store.config.name}</h1>
              <p className="text-slate-400 font-medium">Point of Sale System</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Username</label>
                <input 
                  type="text" 
                  value={loginData.username}
                  onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  placeholder="Enter your username"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Password</label>
                <input 
                  type="password" 
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  placeholder="••••••••"
                  required
                />
              </div>
              {loginError && <p className="text-red-500 text-sm font-medium animate-pulse">{loginError}</p>}
              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition transform active:scale-[0.98]"
              >
                Sign In
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">OmniPOS v1.0 • Built with Google Gemini</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Routing logic
  const renderContent = () => {
    if (store.currentUser?.role === Role.ADMIN) {
      switch (currentPath) {
        case '#/admin/inventory': return <InventoryView />;
        case '#/admin/products': return <ProductsView />;
        case '#/admin/cashiers': return <CashiersView />;
        case '#/admin/settings': return <SettingsView />;
        default: return <AdminDashboard />;
      }
    } else {
      switch (currentPath) {
        case '#/cashier/shift': return <ShiftManager />;
        default: return <CashierPOS />;
      }
    }
  };

  return (
    <Layout 
      role={store.currentUser.role} 
      onLogout={store.logout} 
      config={store.config}
      userName={store.currentUser.name}
    >
      {renderContent()}
    </Layout>
  );
};

// Placeholder Admin Views
const InventoryView = () => {
  const { supplies, setSupplies } = useStore();
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Supply Inventory</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg"><i className="fas fa-plus mr-2"></i>Add Supply</button>
      </div>
      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Stock Level</th>
              <th className="p-4">Unit</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {supplies.map(s => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="p-4 font-medium">{s.name}</td>
                <td className="p-4">
                  <div className="flex items-center space-x-2">
                    <span className={s.stock <= s.minStock ? 'text-red-600 font-bold' : ''}>{s.stock}</span>
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${s.stock <= s.minStock ? 'bg-red-500' : 'bg-green-500'}`} 
                        style={{ width: `${Math.min(100, (s.stock / (s.minStock * 2)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-500">{s.unit}</td>
                <td className="p-4">
                  <button className="text-indigo-600 hover:underline"><i className="fas fa-edit"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ProductsView = () => {
  const { products, categories, config } = useStore();
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Product Catalog</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg"><i className="fas fa-plus mr-2"></i>Add Product</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white border rounded-xl overflow-hidden flex flex-col">
            <img src={p.image} className="h-48 w-full object-cover" />
            <div className="p-4 space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="font-bold">{p.name}</h3>
                <span className="font-bold text-indigo-600">{config.currency}{p.price.toFixed(2)}</span>
              </div>
              <p className="text-xs text-slate-400">{categories.find(c => c.id === p.categoryId)?.name}</p>
              <div className="pt-2 border-t">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter mb-1">Recipe / Ingredients</p>
                <div className="flex flex-wrap gap-1">
                  {p.recipe.map((ri, idx) => (
                    <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-medium text-slate-600">
                      {ri.amount} units
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CashiersView = () => {
  const { users } = useStore();
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Staff</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg"><i className="fas fa-user-plus mr-2"></i>New Account</button>
      </div>
      <div className="bg-white rounded-xl border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map(u => (
            <div key={u.id} className="flex items-center space-x-4 p-4 rounded-xl border bg-slate-50">
              <img src={u.avatar} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
              <div>
                <p className="font-bold text-slate-800">{u.name}</p>
                <p className="text-xs text-slate-400">@{u.username} • {u.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SettingsView = () => {
  const { config, setConfig } = useStore();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">POS Customization</h2>
      <div className="max-w-2xl bg-white p-8 rounded-xl border space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700">Store Name</label>
          <input 
            type="text" 
            value={config.name} 
            onChange={e => setConfig({...config, name: e.target.value})}
            className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Theme Color</label>
            <div className="flex items-center space-x-4">
              <input 
                type="color" 
                value={config.themeColor} 
                onChange={e => setConfig({...config, themeColor: e.target.value})}
                className="w-12 h-12 rounded-lg cursor-pointer border-none"
              />
              <span className="text-xs font-mono text-slate-400">{config.themeColor}</span>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Tax Rate (%)</label>
            <input 
              type="number" 
              value={config.taxRate * 100} 
              onChange={e => setConfig({...config, taxRate: parseFloat(e.target.value) / 100})}
              className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
        <div className="pt-4 border-t">
          <button 
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition"
            onClick={() => alert('Changes saved to localStorage!')}
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
