
import React, { useState, useRef } from 'react';
import { Brand } from '../types';

interface BrandListProps {
  brands: Brand[];
  onAddBrand: (brand: Brand) => void;
  onUpdateBrand: (brand: Brand) => void;
  onDeleteBrand: (id: string) => void;
}

const BrandList: React.FC<BrandListProps> = ({ brands, onAddBrand, onUpdateBrand, onDeleteBrand }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [formData, setFormData] = useState<Partial<Brand>>({
    name: '',
    address: '',
    gstNo: '',
    email: '',
    phone: '',
    logoUrl: '',
    bankAccountName: '',
    bankAccountNumber: '',
    bankIfsc: '',
    bankName: ''
  });
  const logoInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setFormData({ 
      name: '', 
      address: '', 
      gstNo: '', 
      email: '', 
      phone: '', 
      logoUrl: '',
      bankAccountName: '',
      bankAccountNumber: '',
      bankIfsc: '',
      bankName: ''
    });
    setEditingBrand(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData(brand);
    setIsModalOpen(true);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBrand) {
      onUpdateBrand({ ...editingBrand, ...formData } as Brand);
    } else {
      const brand: Brand = {
        ...(formData as Brand),
        id: `BRAND-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      onAddBrand(brand);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Brands & Identities</h2>
          <p className="text-slate-500 font-medium">Manage corporate identities for multiple branding and white-labeled invoicing.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2"
        >
          <i className="fas fa-plus"></i>
          <span>Add New Brand</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {brands.map(brand => (
          <div key={brand.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-xl transition-all group flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 overflow-hidden shadow-inner group-hover:border-indigo-100 transition-colors">
                {brand.logoUrl ? (
                  <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-contain p-2" />
                ) : (
                  <i className="fas fa-building text-3xl text-slate-300"></i>
                )}
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleOpenEdit(brand)}
                  className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center transition-all"
                  title="Edit Brand"
                >
                  <i className="fas fa-edit text-xs"></i>
                </button>
                <button 
                  onClick={() => confirm(`Delete ${brand.name}?`) && onDeleteBrand(brand.id)}
                  className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition-all"
                  title="Delete Brand"
                >
                  <i className="fas fa-trash text-xs"></i>
                </button>
              </div>
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-1">{brand.name}</h3>
            <div className="flex items-center space-x-2 mb-6">
              <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-lg tracking-widest">{brand.id}</span>
              {brand.gstNo && (
                <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg tracking-widest">GST: {brand.gstNo}</span>
              )}
            </div>

            <div className="space-y-4 flex-grow">
              <div className="flex items-start space-x-3 text-slate-500 group/item">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 group-hover/item:bg-indigo-50 transition-colors">
                   <i className="fas fa-location-dot text-[10px] text-slate-300 group-hover/item:text-indigo-400"></i>
                </div>
                <span className="text-sm font-medium leading-relaxed pt-1 line-clamp-2">{brand.address}</span>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-50 space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Bank Details</p>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-600">
                  <span className="text-slate-400">Account Name</span>
                  <span className="text-right truncate">{brand.bankAccountName || 'Not Set'}</span>
                  <span className="text-slate-400">Account Number</span>
                  <span className="text-right">{brand.bankAccountNumber || 'Not Set'}</span>
                  <span className="text-slate-400">Bank</span>
                  <span className="text-right truncate">{brand.bankName || 'Not Set'}</span>
                  <span className="text-slate-400">IFSC</span>
                  <span className="text-right">{brand.bankIfsc || 'Not Set'}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-50 text-right">
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Added {new Date(brand.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
        
        <button 
          onClick={handleOpenAdd}
          className="border-4 border-dashed border-slate-100 rounded-[2.5rem] p-8 flex flex-col items-center justify-center space-y-4 text-slate-300 hover:border-indigo-200 hover:text-indigo-400 hover:bg-indigo-50/20 transition-all group min-h-[400px]"
        >
          <div className="w-20 h-20 rounded-full border-4 border-dashed border-slate-100 flex items-center justify-center group-hover:border-indigo-200 group-hover:rotate-90 transition-all duration-500">
            <i className="fas fa-plus text-2xl"></i>
          </div>
          <span className="text-lg font-black uppercase tracking-widest">Create Identity</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in duration-300">
            <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
               <div className="flex items-center space-x-4">
                 <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-indigo-100">
                   <i className="fas fa-copyright"></i>
                 </div>
                 <h2 className="text-2xl font-black text-slate-900">{editingBrand ? 'Edit Identity' : 'New Identity'}</h2>
               </div>
               <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-2xl hover:bg-slate-200 text-slate-400 flex items-center justify-center transition-all">
                 <i className="fas fa-times"></i>
               </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-8 custom-scrollbar">
              <div className="flex flex-col items-center space-y-4 mb-4">
                <div 
                  onClick={() => logoInputRef.current?.click()}
                  className="w-32 h-32 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-all overflow-hidden relative group"
                >
                  {formData.logoUrl ? (
                    <>
                      <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-contain p-4" />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                         <i className="fas fa-camera text-xl"></i>
                      </div>
                    </>
                  ) : (
                    <>
                      <i className="fas fa-image text-2xl text-slate-300 mb-2"></i>
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Upload Logo</span>
                    </>
                  )}
                  <input ref={logoInputRef} type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </div>
                {formData.logoUrl && (
                  <button type="button" onClick={() => setFormData({...formData, logoUrl: ''})} className="text-[10px] font-black uppercase text-rose-500 hover:underline">Remove Logo</button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Brand Name</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Acme Studio" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">GST / Tax ID</label>
                  <input required value={formData.gstNo} onChange={e => setFormData({...formData, gstNo: e.target.value})} placeholder="29AABCU1234F1Z5" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Corporate Address</label>
                <textarea required rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Registered business address..." className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Public Email</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="contact@brand.com" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Support Phone</label>
                  <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+91 00000 00000" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                </div>
              </div>

              <div className="bg-indigo-50/50 p-8 rounded-[2.5rem] border border-indigo-100 space-y-6">
                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest border-b border-indigo-100 pb-2">Financial Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Account Holder Name</label>
                      <input required value={formData.bankAccountName} onChange={e => setFormData({...formData, bankAccountName: e.target.value})} placeholder="Full Legal Name" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Account Number</label>
                      <input required value={formData.bankAccountNumber} onChange={e => setFormData({...formData, bankAccountNumber: e.target.value})} placeholder="e.g. 0011223344" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">IFSC Code</label>
                      <input required value={formData.bankIfsc} onChange={e => setFormData({...formData, bankIfsc: e.target.value})} placeholder="IFSC" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all uppercase" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] ml-1">Bank Name</label>
                      <input required value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} placeholder="Full Bank Name" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold transition-all" />
                   </div>
                </div>
              </div>

              <div className="pt-6 flex space-x-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-500 font-black uppercase text-xs tracking-widest hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-2 px-12 py-4 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
                  {editingBrand ? 'Update Identity' : 'Save Identity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandList;
