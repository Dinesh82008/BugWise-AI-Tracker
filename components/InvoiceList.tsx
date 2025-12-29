
import React, { useState, useMemo, useRef } from 'react';
import { Invoice, Client, Project, InvoiceStatus, InvoiceItem, Brand } from '../types';

interface InvoiceListProps {
  invoices: Invoice[];
  clients: Client[];
  projects: Project[];
  brands: Brand[];
  onAddInvoice: (invoice: Invoice) => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices, clients, projects, brands, onAddInvoice, onUpdateInvoiceStatus }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [filterStatus, setFilterStatus] = useState<InvoiceStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  // Invoice Form State
  const [newInvoiceItems, setNewInvoiceItems] = useState<InvoiceItem[]>([{ description: '', hsnNo: '', quantity: 1, rate: 0 }]);
  const [formMetadata, setFormMetadata] = useState({
    clientId: clients[0]?.id || '',
    projectId: projects[0]?.id || '',
    brandId: brands[0]?.id || '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const stats = useMemo(() => {
    const total = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const paid = invoices.filter(i => i.status === InvoiceStatus.PAID).reduce((sum, inv) => sum + inv.total, 0);
    const pending = invoices.filter(i => i.status === InvoiceStatus.PENDING).reduce((sum, inv) => sum + inv.total, 0);
    const overdue = invoices.filter(i => i.status === InvoiceStatus.OVERDUE).reduce((sum, inv) => sum + inv.total, 0);
    return { total, paid, pending, overdue };
  }, [invoices]);

  const filteredInvoices = invoices.filter(inv => {
    const client = clients.find(c => c.id === inv.clientId);
    const matchesFilter = filterStatus === 'All' || inv.status === filterStatus;
    const matchesSearch = inv.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          client?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          client?.company.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusStyle = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case InvoiceStatus.PENDING: return 'bg-amber-50 text-amber-700 border-amber-200';
      case InvoiceStatus.OVERDUE: return 'bg-rose-50 text-rose-700 border-rose-200';
      case InvoiceStatus.CANCELLED: return 'bg-slate-50 text-slate-500 border-slate-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const addItemRow = () => setNewInvoiceItems([...newInvoiceItems, { description: '', hsnNo: '', quantity: 1, rate: 0 }]);
  const removeItemRow = (index: number) => setNewInvoiceItems(newInvoiceItems.filter((_, i) => i !== index));
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const updated = [...newInvoiceItems];
    updated[index] = { ...updated[index], [field]: value };
    setNewInvoiceItems(updated);
  };

  const invoiceSubtotal = newInvoiceItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const taxAmount = invoiceSubtotal * 0.18; // 18% GST default
  const invoiceTotal = invoiceSubtotal + taxAmount;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newInvoice: Invoice = {
      id: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      clientId: formMetadata.clientId,
      projectId: formMetadata.projectId,
      brandId: formMetadata.brandId,
      createdAt: new Date().toISOString(),
      dueDate: formMetadata.dueDate,
      status: InvoiceStatus.PENDING,
      items: newInvoiceItems,
      total: invoiceTotal,
      taxAmount: taxAmount,
    };
    onAddInvoice(newInvoice);
    setIsModalOpen(false);
    setNewInvoiceItems([{ description: '', hsnNo: '', quantity: 1, rate: 0 }]);
  };

  const handleDownloadPDF = async (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsGeneratingPdf(true);
    
    setTimeout(async () => {
      const element = document.getElementById('invoice-pdf-template');
      if (!element) {
        setIsGeneratingPdf(false);
        return;
      }

      const opt = {
        margin: 0,
        filename: `${invoice.id}.pdf`,
        image: { type: 'jpeg', quality: 1.0 },
        html2canvas: { 
          scale: 3, 
          useCORS: true,
          letterRendering: true,
          scrollY: 0,
          scrollX: 0,
          windowWidth: 794, 
          backgroundColor: '#ffffff',
          x: 0,
          y: 0,
          width: 794,
          height: 1123
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      try {
        // @ts-ignore
        await html2pdf().from(element).set(opt).save();
      } catch (error) {
        console.error("PDF Generation Error:", error);
      } finally {
        setIsGeneratingPdf(false);
      }
    }, 1500);
  };

  const handlePreview = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsPreviewOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* 
        ROBUST PDF TEMPLATE (Off-screen)
      */}
      <div 
        style={{ 
          position: 'fixed', 
          top: '-2000px', 
          left: 0, 
          width: '794px',
          height: '1123px',
          backgroundColor: 'white',
          zIndex: -9999,
          overflow: 'hidden'
        }}
      >
        <div id="invoice-pdf-template" className="bg-white p-16 h-full flex flex-col font-sans text-slate-900">
          {selectedInvoice && (() => {
            const client = clients.find(c => c.id === selectedInvoice.clientId);
            const project = projects.find(p => p.id === selectedInvoice.projectId);
            const brand = brands.find(b => b.id === selectedInvoice.brandId);
            const subtotal = selectedInvoice.items.reduce((sum, i) => sum + (i.quantity * i.rate), 0);
            return (
              <div className="flex flex-col h-full">
                <div className="flex justify-between items-start mb-16">
                  <div className="flex-1">
                    {brand?.logoUrl ? (
                      <img src={brand.logoUrl} alt="Logo" className="h-14 mb-4 object-contain" />
                    ) : (
                      <div className="flex items-center space-x-2 mb-4">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                          <i className="fas fa-microchip text-white text-sm"></i>
                        </div>
                        <h1 className="text-xl font-black text-slate-900 tracking-tight">{brand?.name || 'BugWise AI'}</h1>
                      </div>
                    )}
                    <div className="text-[9px] text-slate-500 leading-normal">
                      <p className="font-black text-slate-800 uppercase tracking-widest mb-1">Registered Address</p>
                      <p className="font-bold text-slate-900 mb-0.5">{brand?.name}</p>
                      <p className="whitespace-pre-wrap max-w-[280px]">{brand?.address}</p>
                      <div className="mt-2 space-y-0.5 border-t border-slate-100 pt-2">
                        {brand?.email && <p>Email: {brand.email}</p>}
                        {brand?.phone && <p>Phone: {brand.phone}</p>}
                        {brand?.gstNo && <p className="font-black text-indigo-600 mt-0.5 uppercase">GSTIN: {brand.gstNo}</p>}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 text-right flex flex-col items-end">
                    <h2 className="text-4xl font-black text-slate-100 tracking-tighter mb-4 leading-none select-none uppercase">TAX INVOICE</h2>
                    <div className="bg-slate-900 text-white p-4 rounded-xl min-w-[200px] text-left shadow-lg">
                      <div className="mb-2">
                        <p className="text-[7px] font-black uppercase text-slate-400 tracking-[0.2em] mb-0.5">Reference ID</p>
                        <p className="text-base font-black tracking-tight">{selectedInvoice.id}</p>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[7px] font-black uppercase text-slate-400 tracking-[0.2em] mb-0.5">Date issued</p>
                          <p className="text-xs font-bold">{new Date(selectedInvoice.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-12 mb-12">
                  <div className="border-l-2 border-indigo-600 pl-6 py-1">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Invoice Recipient</p>
                    <p className="text-lg font-black text-slate-900 mb-1 leading-tight">{client?.company}</p>
                    <p className="text-xs font-bold text-slate-600 mb-3">{client?.name}</p>
                    <div className="text-[9px] text-slate-500 leading-relaxed font-medium max-w-[240px]">
                      {client?.address}
                    </div>
                    {client?.gstNo && (
                      <div className="mt-3 flex items-center space-x-2">
                        <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Recipient GST:</span>
                        <span className="text-[8px] font-black text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{client.gstNo}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right flex flex-col justify-end py-1">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Service Parameters</p>
                    <div className="space-y-2 text-right">
                      <div className="flex justify-end items-center space-x-4">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Due On:</span>
                        <span className="text-xs font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-md">{new Date(selectedInvoice.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div className="flex justify-end items-center space-x-4">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Project:</span>
                        <span className="text-xs font-black text-slate-800">{project?.name || 'Consultancy'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex-1">
                  <table className="w-full" style={{ tableLayout: 'fixed' }}>
                    <thead>
                      <tr className="border-b border-slate-900">
                        <th className="py-4 text-left text-[8px] font-black uppercase text-slate-400 tracking-[0.2em] w-[55%]">Service Description</th>
                        <th className="py-4 text-center text-[8px] font-black uppercase text-slate-400 tracking-[0.2em] w-[10%]">Qty</th>
                        <th className="py-4 text-right text-[8px] font-black uppercase text-slate-400 tracking-[0.2em] w-[15%]">Rate (INR)</th>
                        <th className="py-4 text-right text-[8px] font-black uppercase text-slate-400 tracking-[0.2em] w-[20%]">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedInvoice.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-5 pr-4 align-top">
                            <p className="font-black text-slate-800 text-sm leading-tight mb-1">{item.description}</p>
                            {item.hsnNo && <p className="text-[7px] font-black text-indigo-500 uppercase tracking-widest">HSN/SAC: {item.hsnNo}</p>}
                          </td>
                          <td className="py-5 text-center text-sm font-black text-slate-700 align-top">{item.quantity}</td>
                          <td className="py-5 text-right text-sm font-bold text-slate-700 align-top">{formatCurrency(item.rate)}</td>
                          <td className="py-5 text-right text-sm font-black text-slate-900 align-top">{formatCurrency(item.quantity * item.rate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-100">
                  <div className="flex justify-between items-start">
                    <div className="w-[50%]">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Electronic Remittance Details</p>
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                        <div className="grid grid-cols-2 gap-y-1.5 text-[9px] font-medium">
                          <span className="text-slate-400 font-bold uppercase text-[7px] tracking-wider">Account Name</span>
                          <span className="font-bold text-slate-800">{brand?.bankAccountName || brand?.name}</span>
                          <span className="text-slate-400 font-bold uppercase text-[7px] tracking-wider">Bank</span>
                          <span className="text-slate-700">{brand?.bankName || 'Digital Commerce Bank'}</span>
                          <span className="text-slate-400 font-bold uppercase text-[7px] tracking-wider">IFSC / Routing</span>
                          <span className="font-bold text-slate-700">{brand?.bankIfsc || 'DCBK0009876'}</span>
                          <span className="text-slate-400 font-bold uppercase text-[7px] tracking-wider">Number</span>
                          <span className="font-black text-indigo-600">{brand?.bankAccountNumber || '4455 1234 8899 0011'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-[35%] space-y-3">
                      <div className="flex justify-between items-center text-[9px]">
                        <span className="text-slate-400 font-black uppercase tracking-widest">Taxable Basis</span>
                        <span className="font-bold text-slate-800">{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[9px]">
                        <span className="text-slate-400 font-black uppercase tracking-widest">GST (18%)</span>
                        <span className="font-bold text-slate-800">{formatCurrency(selectedInvoice.taxAmount || subtotal * 0.18)}</span>
                      </div>
                      <div className="pt-5 border-t-2 border-slate-900 flex justify-between items-end">
                        <span className="text-[9px] font-black uppercase text-slate-400 pb-1 tracking-widest">Payable Net</span>
                        <span className="text-2xl font-black text-indigo-600 tracking-tighter leading-none">{formatCurrency(selectedInvoice.total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 flex justify-between items-center border-t border-slate-50 pt-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                      <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">System Generated Document — Verified by BugWise AI Security Node</span>
                    </div>
                    <span className="text-[7px] font-black text-slate-200 uppercase tracking-widest">Ref: {selectedInvoice.id}</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Main UI Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Billing Center</h2>
          <p className="text-slate-500 font-medium">Overview of your revenue and pending collections in INR.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2 active:scale-95"
        >
          <i className="fas fa-file-circle-plus text-lg"></i>
          <span>Create New Invoice</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Billed', value: stats.total, icon: 'fa-money-bill-wave', color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Paid Revenue', value: stats.paid, icon: 'fa-check-circle', color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending Payout', value: stats.pending, icon: 'fa-clock', color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Overdue Payments', value: stats.overdue, icon: 'fa-triangle-exclamation', color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-5">
            <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center text-xl`}>
              <i className={`fas ${stat.icon}`}></i>
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-black text-slate-800">{formatCurrency(stat.value)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-slate-50/30">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...Object.values(InvoiceStatus)].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s as any)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  filterStatus === s 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white text-slate-500 hover:text-slate-800 border border-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="relative group">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500"></i>
            <input 
              type="text" 
              placeholder="Search by ID or Client..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none w-full lg:w-80 transition-all font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-5 text-xs font-black uppercase text-slate-400 tracking-widest">Invoice</th>
                <th className="px-10 py-5 text-xs font-black uppercase text-slate-400 tracking-widest">Client & Brand</th>
                <th className="px-10 py-5 text-xs font-black uppercase text-slate-400 tracking-widest text-center">Amount</th>
                <th className="px-10 py-5 text-xs font-black uppercase text-slate-400 tracking-widest">Status</th>
                <th className="px-10 py-5 text-xs font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map(inv => {
                const client = clients.find(c => c.id === inv.clientId);
                const brand = brands.find(b => b.id === inv.brandId);
                
                return (
                  <tr key={inv.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                          <i className="fas fa-file-invoice"></i>
                        </div>
                        <span className="font-bold text-slate-900">{inv.id}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="font-black text-slate-800 text-sm">{client?.company || 'Direct Client'}</span>
                        <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">{brand?.name || 'Standard Branding'}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-center">
                      <span className="text-lg font-black text-slate-900 tracking-tight">{formatCurrency(inv.total)}</span>
                    </td>
                    <td className="px-10 py-6">
                      <select
                        value={inv.status}
                        onChange={(e) => onUpdateInvoiceStatus(inv.id, e.target.value as InvoiceStatus)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border tracking-widest outline-none focus:ring-4 focus:ring-indigo-500/10 cursor-pointer transition-all ${getStatusStyle(inv.status)}`}
                      >
                        {Object.values(InvoiceStatus).map(status => (
                          <option key={status} value={status} className="bg-white text-slate-900 font-bold lowercase first-letter:uppercase">
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button 
                          onClick={() => handlePreview(inv)}
                          disabled={isGeneratingPdf}
                          title="Preview"
                          className="w-10 h-10 rounded-xl text-slate-400 hover:bg-white hover:text-indigo-600 hover:shadow-sm border border-transparent hover:border-slate-200 transition-all flex items-center justify-center disabled:opacity-30"
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          onClick={() => handleDownloadPDF(inv)}
                          disabled={isGeneratingPdf}
                          title="Download PDF"
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border border-transparent hover:border-slate-200 hover:shadow-sm disabled:opacity-30 ${isGeneratingPdf && selectedInvoice?.id === inv.id ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:bg-white hover:text-emerald-600'}`}
                        >
                          {isGeneratingPdf && selectedInvoice?.id === inv.id ? (
                            <i className="fas fa-circle-notch fa-spin"></i>
                          ) : (
                            <i className="fas fa-file-pdf"></i>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[90vh] animate-in zoom-in slide-in-from-bottom-10 duration-500">
            <div className="px-12 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30 shrink-0">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-lg shadow-indigo-100">
                  <i className="fas fa-file-invoice"></i>
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">New Invoice</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Draft Generation</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-2xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 text-slate-400 flex items-center justify-center transition-all">
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h3 className="text-sm font-black uppercase text-indigo-600 tracking-[0.2em]">1. Corporate Identity</h3>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Sending As (Brand)</label>
                    <select 
                      required 
                      value={formMetadata.brandId} 
                      onChange={e => setFormMetadata({...formMetadata, brandId: e.target.value})} 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold transition-all appearance-none"
                    >
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <h3 className="text-sm font-black uppercase text-indigo-600 tracking-[0.2em]">2. Client Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Recipient Client</label>
                      <select 
                        required 
                        value={formMetadata.clientId} 
                        onChange={e => setFormMetadata({...formMetadata, clientId: e.target.value})} 
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 font-medium transition-all appearance-none"
                      >
                        {clients.map(c => <option key={c.id} value={c.id}>{c.company}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">Due Date</label>
                      <input 
                        required 
                        type="date" 
                        value={formMetadata.dueDate} 
                        onChange={e => setFormMetadata({...formMetadata, dueDate: e.target.value})} 
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 font-medium transition-all" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-sm font-black uppercase text-indigo-600 tracking-[0.2em]">3. Invoice Line Items</h3>
                  <button 
                    type="button" 
                    onClick={addItemRow}
                    className="text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                  >
                    <i className="fas fa-plus mr-2"></i> Add Item
                  </button>
                </div>
                <div className="space-y-4">
                  {newInvoiceItems.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-5">
                        <input 
                          required 
                          placeholder="Description" 
                          value={item.description}
                          onChange={(e) => updateItem(index, 'description', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-sm transition-all" 
                        />
                      </div>
                      <div className="col-span-2 text-center">
                        <input 
                          required 
                          type="number" 
                          placeholder="Qty" 
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-sm font-bold" 
                        />
                      </div>
                      <div className="col-span-4">
                        <input 
                          required 
                          type="number" 
                          placeholder="Rate" 
                          value={item.rate}
                          onChange={(e) => updateItem(index, 'rate', Number(e.target.value))}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black" 
                        />
                      </div>
                      <div className="col-span-1">
                        <button onClick={() => removeItemRow(index)} className="text-rose-500 hover:text-rose-700">
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex justify-end">
                <div className="w-64 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400 font-bold">Subtotal:</span>
                    <span className="font-bold">{formatCurrency(invoiceSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-black text-slate-900 pt-4 border-t-2 border-slate-200">
                    <span>Total:</span>
                    <span>{formatCurrency(invoiceTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-6 pt-10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 text-slate-500 font-black uppercase text-xs tracking-widest rounded-3xl hover:bg-slate-50 transition-all">Discard Draft</button>
                <button type="button" onClick={handleCreate} className="flex-1 py-5 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-3xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Save Invoice</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Synchronized PDF Preview Modal */}
      {isPreviewOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[60] flex items-center justify-center p-8">
          <div className="bg-white w-full max-w-5xl h-full rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
            <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <i className="fas fa-file-pdf"></i>
                </div>
                <h2 className="text-xl font-black text-slate-900">PDF Preview — {selectedInvoice.id}</h2>
              </div>
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => handleDownloadPDF(selectedInvoice)}
                  disabled={isGeneratingPdf}
                  className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2 disabled:opacity-50"
                >
                  {isGeneratingPdf ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-download"></i>}
                  <span>{isGeneratingPdf ? 'Generating...' : 'Download PDF'}</span>
                </button>
                <button onClick={() => setIsPreviewOpen(false)} className="w-10 h-10 rounded-xl hover:bg-slate-50 text-slate-400 flex items-center justify-center transition-all border border-slate-200">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-slate-100 p-12 custom-scrollbar">
              {/* This inner div mimics the A4 template's internal layout exactly */}
              <div className="bg-white shadow-2xl mx-auto w-full max-w-[794px] min-h-[1123px] p-16 flex flex-col font-sans text-slate-900">
                {(() => {
                  const client = clients.find(c => c.id === selectedInvoice.clientId);
                  const project = projects.find(p => p.id === selectedInvoice.projectId);
                  const brand = brands.find(b => b.id === selectedInvoice.brandId);
                  const subtotal = selectedInvoice.items.reduce((sum, i) => sum + (i.quantity * i.rate), 0);
                  return (
                    <div className="flex flex-col h-full">
                      {/* Preview Header */}
                      <div className="flex justify-between items-start mb-16">
                        <div className="flex-1">
                          {brand?.logoUrl ? (
                            <img src={brand.logoUrl} alt="Logo" className="h-14 mb-4 object-contain" />
                          ) : (
                            <div className="flex items-center space-x-2 mb-4">
                              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <i className="fas fa-microchip text-white text-sm"></i>
                              </div>
                              <h1 className="text-xl font-black text-slate-900 tracking-tight">{brand?.name || 'BugWise AI'}</h1>
                            </div>
                          )}
                          <div className="text-[10px] text-slate-500 leading-normal">
                            <p className="font-black text-slate-800 uppercase tracking-widest mb-1">Registered Address</p>
                            <p className="font-bold text-slate-900 mb-0.5">{brand?.name}</p>
                            <p className="whitespace-pre-wrap max-w-[280px]">{brand?.address}</p>
                            <div className="mt-2 space-y-0.5 border-t border-slate-100 pt-2">
                              {brand?.email && <p>Email: {brand.email}</p>}
                              {brand?.phone && <p>Phone: {brand.phone}</p>}
                              {brand?.gstNo && <p className="font-black text-indigo-600 mt-0.5 uppercase">GSTIN: {brand.gstNo}</p>}
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 text-right flex flex-col items-end">
                          <h2 className="text-4xl font-black text-slate-100 tracking-tighter mb-4 leading-none select-none uppercase">TAX INVOICE</h2>
                          <div className="bg-slate-900 text-white p-4 rounded-xl min-w-[200px] text-left shadow-lg">
                            <div className="mb-2">
                              <p className="text-[7px] font-black uppercase text-slate-400 tracking-[0.2em] mb-0.5">Reference ID</p>
                              <p className="text-base font-black tracking-tight">{selectedInvoice.id}</p>
                            </div>
                            <div>
                              <p className="text-[7px] font-black uppercase text-slate-400 tracking-[0.2em] mb-0.5">Date issued</p>
                              <p className="text-xs font-bold">{new Date(selectedInvoice.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Preview Billing Grid */}
                      <div className="grid grid-cols-2 gap-12 mb-12">
                        <div className="border-l-2 border-indigo-600 pl-6 py-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Invoice Recipient</p>
                          <p className="text-lg font-black text-slate-900 mb-1 leading-tight">{client?.company}</p>
                          <p className="text-xs font-bold text-slate-600 mb-3">{client?.name}</p>
                          <div className="text-[10px] text-slate-500 leading-relaxed font-medium max-w-[240px]">
                            {client?.address}
                          </div>
                          {client?.gstNo && (
                            <div className="mt-3 flex items-center space-x-2">
                              <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Recipient GST:</span>
                              <span className="text-[8px] font-black text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{client.gstNo}</span>
                            </div>
                          )}
                        </div>
                        <div className="text-right flex flex-col justify-end py-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Service Parameters</p>
                          <div className="space-y-2 text-right">
                            <div className="flex justify-end items-center space-x-4">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Due On:</span>
                              <span className="text-xs font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-md">{new Date(selectedInvoice.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                            </div>
                            <div className="flex justify-end items-center space-x-4">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Project:</span>
                              <span className="text-xs font-black text-slate-800">{project?.name || 'Consultancy'}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Preview Items Table */}
                      <div className="flex-1">
                        <table className="w-full" style={{ tableLayout: 'fixed' }}>
                          <thead>
                            <tr className="border-b border-slate-900">
                              <th className="py-4 text-left text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] w-[55%]">Service Description</th>
                              <th className="py-4 text-center text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] w-[10%]">Qty</th>
                              <th className="py-4 text-right text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] w-[15%]">Rate (INR)</th>
                              <th className="py-4 text-right text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] w-[20%]">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedInvoice.items.map((item, idx) => (
                              <tr key={idx}>
                                <td className="py-5 pr-4 align-top">
                                  <p className="font-black text-slate-800 text-sm leading-tight mb-1">{item.description}</p>
                                  {item.hsnNo && <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest">HSN/SAC: {item.hsnNo}</p>}
                                </td>
                                <td className="py-5 text-center text-sm font-black text-slate-700 align-top">{item.quantity}</td>
                                <td className="py-5 text-right text-sm font-bold text-slate-700 align-top">{formatCurrency(item.rate)}</td>
                                <td className="py-5 text-right text-sm font-black text-slate-900 align-top">{formatCurrency(item.quantity * item.rate)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Preview Financial Footer */}
                      <div className="mt-12 pt-8 border-t border-slate-100">
                        <div className="flex justify-between items-start">
                          <div className="w-[50%]">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Electronic Remittance Details</p>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                              <div className="grid grid-cols-2 gap-y-2 text-[10px] font-medium">
                                <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">Account Name</span>
                                <span className="font-bold text-slate-800">{brand?.bankAccountName || brand?.name}</span>
                                <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">Bank</span>
                                <span className="text-slate-700">{brand?.bankName || 'Digital Commerce Bank'}</span>
                                <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">IFSC / Routing</span>
                                <span className="font-bold text-slate-700">{brand?.bankIfsc || 'DCBK0009876'}</span>
                                <span className="text-slate-400 font-bold uppercase text-[8px] tracking-wider">Number</span>
                                <span className="font-black text-indigo-600">{brand?.bankAccountNumber || '4455 1234 8899 0011'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="w-[35%] space-y-4">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-slate-400 font-black uppercase tracking-widest">Taxable Basis</span>
                              <span className="font-bold text-slate-800">{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-slate-400 font-black uppercase tracking-widest">GST (18%)</span>
                              <span className="font-bold text-slate-800">{formatCurrency(selectedInvoice.taxAmount || subtotal * 0.18)}</span>
                            </div>
                            <div className="pt-6 border-t-2 border-slate-900 flex justify-between items-end">
                              <span className="text-[10px] font-black uppercase text-slate-400 pb-1 tracking-widest">Payable Net</span>
                              <span className="text-3xl font-black text-indigo-600 tracking-tighter leading-none">{formatCurrency(selectedInvoice.total)}</span>
                            </div>
                            <p className="text-right text-[8px] font-black text-slate-300 uppercase tracking-widest pt-2">All figures in Indian Rupees (INR)</p>
                          </div>
                        </div>

                        <div className="mt-12 flex justify-between items-center border-t border-slate-50 pt-6">
                          <div className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                            <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Verified Digital Audit — BugWise AI security network</span>
                          </div>
                          <span className="text-[8px] font-black text-slate-200 uppercase tracking-widest">Ref: {selectedInvoice.id}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceList;
