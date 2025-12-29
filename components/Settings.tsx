
import React, { useState } from 'react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdateSettings }) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Settings</h2>
          <p className="text-slate-500 font-medium">Configure outreach channels and internal notifications.</p>
        </div>
        {isSaved && (
          <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold border border-emerald-100 flex items-center space-x-2 animate-bounce">
            <i className="fas fa-check-circle"></i>
            <span>Configuration Saved Successfully</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 pb-20">
        {/* SMTP Configuration */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-10 py-6 bg-slate-50/50 border-b border-slate-100 flex items-center space-x-4">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
              <i className="fas fa-envelope-open-text"></i>
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest text-sm">SMTP Configuration (Email Outreach)</h3>
          </div>
          <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SMTP Host</label>
              <input 
                type="text" 
                value={formData.smtp.host}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, host: e.target.value}})}
                placeholder="smtp.gmail.com" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SMTP Port</label>
              <input 
                type="text" 
                value={formData.smtp.port}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, port: e.target.value}})}
                placeholder="587" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SMTP Username</label>
              <input 
                type="text" 
                value={formData.smtp.user}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, user: e.target.value}})}
                placeholder="yourname@gmail.com" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SMTP Password</label>
              <input 
                type="password" 
                value={formData.smtp.pass}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, pass: e.target.value}})}
                placeholder="••••••••••••" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sender Email (From)</label>
              <input 
                type="email" 
                value={formData.smtp.fromEmail}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, fromEmail: e.target.value}})}
                placeholder="outreach@yourdomain.com" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
            <div className="flex items-center space-x-3 pt-8">
              <input 
                type="checkbox" 
                id="useTls"
                checked={formData.smtp.useTls}
                onChange={e => setFormData({...formData, smtp: {...formData.smtp, useTls: e.target.checked}})}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="useTls" className="text-xs font-bold text-slate-600 uppercase tracking-widest cursor-pointer">Enable TLS Security</label>
            </div>
          </div>
        </div>

        {/* WhatsApp API Configuration */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-10 py-6 bg-slate-50/50 border-b border-slate-100 flex items-center space-x-4">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
              <i className="fab fa-whatsapp"></i>
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest text-sm">WhatsApp Business API Integration (Meta)</h3>
          </div>
          <div className="p-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number ID</label>
                <input 
                  type="text" 
                  value={formData.whatsapp.phoneNumberId}
                  onChange={e => setFormData({...formData, whatsapp: {...formData.whatsapp, phoneNumberId: e.target.value}})}
                  placeholder="e.g. 10452637281928" 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">WhatsApp Business Account ID</label>
                <input 
                  type="text" 
                  value={formData.whatsapp.businessAccountId}
                  onChange={e => setFormData({...formData, whatsapp: {...formData.whatsapp, businessAccountId: e.target.value}})}
                  placeholder="e.g. 928374650192" 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Meta Access Token (Permanent/System User)</label>
              <textarea 
                rows={3}
                value={formData.whatsapp.accessToken}
                onChange={e => setFormData({...formData, whatsapp: {...formData.whatsapp, accessToken: e.target.value}})}
                placeholder="EAAGzDk..." 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all font-mono" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Default Campaign Template Name</label>
              <input 
                type="text" 
                value={formData.whatsapp.defaultTemplate}
                onChange={e => setFormData({...formData, whatsapp: {...formData.whatsapp, defaultTemplate: e.target.value}})}
                placeholder="outreach_v1" 
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" 
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            type="submit"
            className="px-12 py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 flex items-center space-x-3"
          >
            <i className="fas fa-save"></i>
            <span>Commit Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
