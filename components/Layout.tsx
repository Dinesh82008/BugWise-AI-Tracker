
import React from 'react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, currentUser, onLogout }) => {
  const isAdmin = currentUser.role === 'Administrator';
  
  const menuItems = [
    { id: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
    { id: 'projects', icon: 'fa-folder', label: 'Projects' },
    { id: 'bugs', icon: 'fa-bug', label: 'All Bugs' },
    ...(isAdmin ? [
      { id: 'leads', icon: 'fa-bullseye', label: 'Leads CRM' },
      { id: 'brands', icon: 'fa-copyright', label: 'Brands' },
      { id: 'clients', icon: 'fa-address-book', label: 'Clients' },
      { id: 'invoices', icon: 'fa-file-invoice-dollar', label: 'Invoices' },
      { id: 'automations', icon: 'fa-wand-sparkles', label: 'Automations' },
      { id: 'team', icon: 'fa-users', label: 'Team Management' }
    ] : []),
    { id: 'create', icon: 'fa-plus-circle', label: 'Report Bug' },
    { id: 'settings', icon: 'fa-cog', label: 'Settings' },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6 flex items-center space-x-3 text-white">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <i className="fas fa-microchip text-xl"></i>
          </div>
          <span className="font-bold text-xl tracking-tight">BugWise AI</span>
        </div>

        <nav className="mt-6 flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                activeTab === item.id 
                  ? 'bg-indigo-600/20 text-indigo-400 font-medium' 
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 group relative">
          <div className="flex items-center space-x-3 p-2">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold text-white shadow-lg">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-500 truncate">{currentUser.role}</p>
            </div>
            <button 
              onClick={onLogout}
              className="text-slate-500 hover:text-red-400 transition-colors p-1"
              title="Logout"
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 sticky top-0 z-10">
          <h1 className="text-lg font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h1>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="pl-9 pr-4 py-1.5 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 w-64 outline-none"
              />
            </div>
            <button className="relative text-slate-500 hover:text-slate-700 w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center transition-colors">
              <i className="fas fa-bell"></i>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
