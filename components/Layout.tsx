
import React from 'react';
import { Role } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  role: Role;
  onLogout: () => void;
  config: { name: string; themeColor: string };
  userName: string;
}

const Layout: React.FC<LayoutProps> = ({ children, role, onLogout, config, userName }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden bg-slate-50">
      {/* Mobile Nav */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center">
        <h1 className="font-bold text-lg" style={{ color: config.themeColor }}>{config.name}</h1>
        <button onClick={onLogout} className="text-slate-500 hover:text-red-500">
          <i className="fas fa-sign-out-alt"></i>
        </button>
      </div>

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r h-screen sticky top-0">
        <div className="p-6 border-b">
          <h1 className="font-bold text-2xl" style={{ color: config.themeColor }}>{config.name}</h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{role} PORTAL</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {role === Role.ADMIN ? (
            <>
              <a href="#/admin" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-chart-line"></i> <span>Dashboard</span>
              </a>
              <a href="#/admin/inventory" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-boxes"></i> <span>Inventory</span>
              </a>
              <a href="#/admin/products" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-utensils"></i> <span>Products</span>
              </a>
              <a href="#/admin/cashiers" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-users-cog"></i> <span>Cashiers</span>
              </a>
              <a href="#/admin/settings" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-palette"></i> <span>Customization</span>
              </a>
            </>
          ) : (
            <>
              <a href="#/cashier" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-cash-register"></i> <span>POS Terminal</span>
              </a>
              <a href="#/cashier/shift" className="flex items-center space-x-3 p-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
                <i className="fas fa-clock"></i> <span>Shift Details</span>
              </a>
            </>
          )}
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center space-x-3 mb-4 p-2">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center">
              <i className="fas fa-user text-slate-500"></i>
            </div>
            <div className="truncate">
              <p className="font-medium text-sm text-slate-800">{userName}</p>
              <p className="text-xs text-slate-400">{role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
