
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Bug, BugStatus, BugPriority, Project, Client, Invoice, Campaign, InvoiceStatus } from '../types';

interface DashboardProps {
  bugs: Bug[];
  projects: Project[];
  clients: Client[];
  invoices: Invoice[];
  campaigns: Campaign[];
}

const Dashboard: React.FC<DashboardProps> = ({ bugs, projects, clients, invoices, campaigns }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Stats Calculations
  const totalBilled = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const activeBugs = bugs.filter(b => b.status !== BugStatus.CLOSED).length;
  const activeProjects = projects.filter(p => p.status === 'Active').length;
  const resolutionRate = bugs.length === 0 ? 0 : Math.round((bugs.filter(b => b.status === BugStatus.RESOLVED || b.status === BugStatus.CLOSED).length / bugs.length) * 100);

  const statusData = [
    { name: BugStatus.OPEN, value: bugs.filter(b => b.status === BugStatus.OPEN).length },
    { name: BugStatus.IN_PROGRESS, value: bugs.filter(b => b.status === BugStatus.IN_PROGRESS).length },
    { name: BugStatus.RESOLVED, value: bugs.filter(b => b.status === BugStatus.RESOLVED).length },
    { name: BugStatus.CLOSED, value: bugs.filter(b => b.status === BugStatus.CLOSED).length },
  ];

  const invoiceData = [
    { name: 'Paid', value: invoices.filter(i => i.status === InvoiceStatus.PAID).length },
    { name: 'Pending', value: invoices.filter(i => i.status === InvoiceStatus.PENDING).length },
    { name: 'Overdue', value: invoices.filter(i => i.status === InvoiceStatus.OVERDUE).length },
  ];

  const BUG_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#64748b'];
  const INV_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  const stats = [
    { label: 'Total Bugs', value: bugs.length, icon: 'fa-bug', color: 'bg-rose-50 text-rose-600', trend: `${activeBugs} active` },
    { label: 'Revenue', value: formatCurrency(totalBilled), icon: 'fa-wallet', color: 'bg-emerald-50 text-emerald-600', trend: `${invoices.length} Invoices` },
    { label: 'Partners', value: clients.length, icon: 'fa-users', color: 'bg-indigo-50 text-indigo-600', trend: 'CRM Database' },
    { label: 'Active Ops', value: activeProjects, icon: 'fa-rocket', color: 'bg-sky-50 text-sky-600', trend: `${projects.length} Total Projects` },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Top Strip KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center space-x-5 hover:shadow-lg transition-shadow">
            <div className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center text-xl`}>
              <i className={`fas ${stat.icon}`}></i>
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-slate-800 tracking-tight">{stat.value}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
              <span>Platform Health & Distribution</span>
            </h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                <span className="text-[10px] font-black uppercase text-slate-400">Bugs</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] font-black uppercase text-slate-400">Revenue</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-64">
            <div className="relative h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BUG_COLORS[index % BUG_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-800">{bugs.length}</span>
                <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Total Bugs</span>
              </div>
            </div>
            <div className="relative h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={invoiceData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {invoiceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={INV_COLORS[index % INV_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-800">{invoices.length}</span>
                <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Invoices</span>
              </div>
            </div>
          </div>
        </div>

        {/* Automations Summary Card */}
        <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden flex flex-col">
          <div className="absolute top-0 right-0 p-8 opacity-20">
            <i className="fas fa-wand-sparkles text-8xl text-indigo-400"></i>
          </div>
          <div className="relative z-10 space-y-6 flex-1">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-indigo-400">Live Automations</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-white/10 pb-4">
                <div>
                  <p className="text-3xl font-black text-white">{campaigns.length}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Sequences</p>
                </div>
                <div className="bg-indigo-600/30 text-indigo-400 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                  Running
                </div>
              </div>
              <div className="space-y-3">
                {campaigns.length > 0 ? campaigns.slice(0, 2).map((c, idx) => (
                  <div key={idx} className="flex items-center space-x-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span className="font-bold text-slate-300 truncate">{c.name}</span>
                  </div>
                )) : (
                  <p className="text-xs text-slate-500 italic">No sequences configured yet.</p>
                )}
              </div>
            </div>
          </div>
          <button className="mt-8 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all">
            Manage Outreach
          </button>
        </div>
      </div>

      {/* Grid of Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Bugs Summary */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">Top Active Issues</h3>
            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg uppercase">Resolution: {resolutionRate}%</span>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-50">
                {bugs.slice(0, 5).map((bug, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 group transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate max-w-[200px]">{bug.title}</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{bug.id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                        bug.status === BugStatus.OPEN ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        {bug.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center ml-auto">
                         <i className="fas fa-chevron-right text-[10px] text-slate-300"></i>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Invoices Summary */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">Recent Invoices</h3>
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg uppercase">Collection Active</span>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-50">
                {invoices.slice(0, 5).map((inv, i) => {
                  const client = clients.find(c => c.id === inv.clientId);
                  return (
                    <tr key={i} className="hover:bg-slate-50/50 group transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-800 truncate max-w-[150px]">{client?.company || 'Unknown Client'}</span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{inv.id}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-black text-slate-900">{formatCurrency(inv.total)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                          inv.status === InvoiceStatus.PAID ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center ml-auto">
                           <i className="fas fa-arrow-down text-[10px] text-slate-300"></i>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Projects Stripe */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
           <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest mb-6">Strategic Projects</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((p, i) => (
                <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-indigo-200 hover:bg-white transition-all">
                   <p className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">{p.status}</p>
                   <p className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors truncate">{p.name}</p>
                   <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <span>Lead: {p.lead}</span>
                      <i className="fas fa-external-link-alt opacity-0 group-hover:opacity-100"></i>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Client Contacts Strip */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
           <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest mb-6">Partner Accounts</h3>
           <div className="flex flex-wrap gap-4">
              {clients.slice(0, 8).map((c, i) => (
                <div key={i} className="flex items-center space-x-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 hover:shadow-md transition-shadow">
                   <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-[10px]">
                      {c.company[0]}
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[11px] font-black text-slate-800 leading-none">{c.company}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{c.name}</span>
                   </div>
                </div>
              ))}
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
