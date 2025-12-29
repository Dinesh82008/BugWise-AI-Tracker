
import React, { useState } from 'react';
import { Client } from '../types';

interface ClientListProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
}

const ClientList: React.FC<ClientListProps> = ({ clients, onAddClient }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', company: '', email: '', phone: '', address: '', gstNo: '' });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const client: Client = {
      ...newClient,
      id: `CLI-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    onAddClient(client);
    setIsModalOpen(false);
    setNewClient({ name: '', company: '', email: '', phone: '', address: '', gstNo: '' });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Clients</h2>
          <p className="text-slate-500">Manage your business contacts and partnerships.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2"
        >
          <i className="fas fa-plus"></i>
          <span>Add Client</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div key={client.id} className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all shadow-sm flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl font-bold">
                {client.name.charAt(0)}
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">{client.id}</span>
                {client.gstNo && (
                   <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-black mt-1 inline-block">GST: {client.gstNo}</span>
                )}
              </div>
            </div>
            <h3 className="text-lg font-bold text-slate-800">{client.name}</h3>
            <p className="text-indigo-600 text-sm font-semibold mb-4">{client.company}</p>
            
            <div className="space-y-2 mb-6 flex-grow">
              <div className="flex items-center space-x-3 text-slate-500 text-sm">
                <i className="fas fa-envelope w-4 text-slate-300"></i>
                <span className="truncate">{client.email}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-500 text-sm">
                <i className="fas fa-phone w-4 text-slate-300"></i>
                <span>{client.phone}</span>
              </div>
              <div className="flex items-start space-x-3 text-slate-500 text-sm mt-2">
                <i className="fas fa-location-dot w-4 text-slate-300 mt-1"></i>
                <span className="line-clamp-2">{client.address}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-50 flex justify-between items-center mt-auto">
              <button className="text-indigo-600 text-xs font-bold hover:underline">View Projects</button>
              <button className="text-slate-400 hover:text-slate-600"><i className="fas fa-ellipsis-v"></i></button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-800">New Client</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Full Name</label>
                  <input required type="text" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Company</label>
                  <input required type="text" value={newClient.company} onChange={e => setNewClient({...newClient, company: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="ACME Corp" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">GST No. (Optional)</label>
                <input type="text" value={newClient.gstNo} onChange={e => setNewClient({...newClient, gstNo: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="22AAAAA0000A1Z5" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Email</label>
                <input required type="email" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Phone</label>
                <input required type="text" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" placeholder="+1 (555) 123-4567" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">Address</label>
                <textarea required value={newClient.address} onChange={e => setNewClient({...newClient, address: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" rows={2} placeholder="123 Main St, City, State" />
              </div>
              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-all active:scale-[0.98]">Create Client</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientList;
