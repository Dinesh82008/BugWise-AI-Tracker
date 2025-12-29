
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { findLeadsViaSearch, generateEmailTemplate, deepAuditBusiness } from '../services/geminiService';
import { Lead, WorkflowTask, SavedCategory, Campaign, LeadAudit } from '../types';

interface AutomationDashboardProps {
  defaultTab?: 'leads' | 'audit' | 'campaigns' | 'strategies' | 'crm';
}

const AutomationDashboard: React.FC<AutomationDashboardProps> = ({ defaultTab = 'leads' }) => {
  // Persistence Loading
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('bugwise_leads');
    return saved ? JSON.parse(saved) : [];
  });
  const [savedCategories, setSavedCategories] = useState<SavedCategory[]>(() => {
    const saved = localStorage.getItem('bugwise_strategies');
    return saved ? JSON.parse(saved) : [];
  });
  const [tasks, setTasks] = useState<WorkflowTask[]>(() => {
    const saved = localStorage.getItem('bugwise_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem('bugwise_campaigns');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedLeadForAudit, setSelectedLeadForAudit] = useState<Lead | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [selectedLeadForEmail, setSelectedLeadForEmail] = useState<Lead | null>(null);
  const [aiEmailDraft, setAiEmailDraft] = useState<{ subject: string; body: string } | null>(null);
  const [isWritingEmail, setIsWritingEmail] = useState(false);
  const [emailService, setEmailService] = useState('GMB Optimization');
  const [emailTone, setEmailTone] = useState('Professional');

  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'leads' | 'audit' | 'campaigns' | 'strategies' | 'crm'>(defaultTab);
  const [activeBucket, setActiveBucket] = useState<'All' | 'Cold' | 'Warm' | 'Hot' | 'Archive'>('All');
  const [activeListId, setActiveListId] = useState<string | 'All'>('All');

  // Multi-select for bulk actions
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set());

  // Lead Manual Add/Edit State
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadFormData, setLeadFormData] = useState({
    company: '',
    name: 'Business Owner',
    website: '',
    email: '',
    phone: '',
    address: '',
    bucket: 'Cold' as 'Cold' | 'Warm' | 'Hot' | 'Archive',
    source: 'Intelligence Discovery'
  });

  // CSV Import State
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Niche Suggestions State
  const [showNicheSuggestions, setShowNicheSuggestions] = useState(false);
  const SUGGESTED_NICHES = [
    'Dentists', 'Lawyers', 'Roofing', 'Plumbers', 'HVAC', 'Real Estate', 
    'Digital Marketing', 'Bakeries', 'Coffee Shops', 'Pet Grooming', 
    'Yoga Studios', 'Cleaning Services', 'Locksmiths', 'Daycare', 
    'Auto Repair', 'Salons', 'Gyms', 'Accountants', 'Pest Control'
  ];

  const nicheSuggestions = useMemo(() => {
    if (!category) return SUGGESTED_NICHES.slice(0, 6);
    return SUGGESTED_NICHES.filter(n => n.toLowerCase().includes(category.toLowerCase()));
  }, [category]);

  // Strategy Modal State
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [editingStrategy, setEditingStrategy] = useState<SavedCategory | null>(null);
  const [strategyFormData, setStrategyFormData] = useState({ name: '', category: '', location: '', isAutoSync: false });

  // Sync state to localStorage
  useEffect(() => { localStorage.setItem('bugwise_leads', JSON.stringify(leads)); }, [leads]);
  useEffect(() => { localStorage.setItem('bugwise_strategies', JSON.stringify(savedCategories)); }, [savedCategories]);
  useEffect(() => { localStorage.setItem('bugwise_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('bugwise_campaigns', JSON.stringify(campaigns)); }, [campaigns]);

  // Sync active tab from props
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Advanced Filters State
  const [filters, setFilters] = useState({
    isClosed: false,
    hasWebsite: false,
    hasPhone: false,
    isClaimed: false,
    hasTitle: false,
    hasMetaKeywords: false,
    hasMetaDescription: false,
    hasContactPages: false,
    hasEmails: false,
    hasPhones: false,
    hasFacebook: false,
    hasYoutube: false,
    hasTwitter: false,
    hasInstagram: false,
    hasLinkedin: false,
    hasAdPixels: false,
  });

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const mapApiResultsToLeads = (results: any[], searchLoc: string): Lead[] => {
    return results.map((r: any) => ({
      id: `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: 'Business Owner',
      company: r.company,
      website: r.website,
      address: r.address || searchLoc,
      rating: r.rating || 0,
      reviewCount: r.reviewCount || 0,
      email: r.email || `${r.company.toLowerCase().replace(/\s/g, '')}@example.com`,
      phone: r.phone || `+91 ${Math.floor(7000000000 + Math.random() * 2999999999)}`,
      source: 'Intelligence Discovery',
      status: 'New',
      bucket: 'Cold',
      isSaved: false,
      audit: {
        gmbScore: Math.floor(Math.random() * 40) + (r.isClaimed ? 50 : 10),
        seoScore: Math.floor(Math.random() * 100),
        isClaimed: r.isClaimed || false,
        isClosed: r.isClosed || false,
        hasWebsite: !!r.website,
        socialPresence: {
          facebook: r.facebook,
          instagram: r.instagram,
          twitter: r.twitter,
          linkedin: r.linkedin,
          youtube: r.youtube
        },
        websiteDetails: {
          hasTitle: r.hasTitle || false,
          hasMetaKeywords: r.hasMetaKeywords || false,
          hasMetaDescription: r.hasMetaDescription || false,
          hasContactPages: r.hasContactPages || false,
          hasEmails: r.hasEmails || false,
          hasPhones: r.hasPhones || false,
          hasAdPixels: r.hasAdPixels || false,
        },
        recommendations: r.recommendations || ["Optimize GMB photos", "Improve site speed", "Add customer reviews"]
      },
      createdAt: new Date().toISOString()
    }));
  };

  const handleSearchLeads = async (e?: React.FormEvent, customCat?: string, customLoc?: string, isAppend = false) => {
    if (e) e.preventDefault();
    const searchCat = customCat || category;
    const searchLoc = customLoc || location;
    if (!searchCat || !searchLoc) return;

    setIsSearching(true);
    setShowNicheSuggestions(false);
    try {
      const { results } = await findLeadsViaSearch(searchCat, searchLoc);
      const newLeads = mapApiResultsToLeads(results, searchLoc);

      if (isAppend) {
        setLeads(prev => [...prev, ...newLeads]);
      } else {
        setLeads(prev => [...newLeads, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  // CSV Import/Export
  const handleExportCSV = () => {
    const leadsToExport = activeTab === 'crm' ? leads.filter(l => l.isSaved) : leads;
    if (leadsToExport.length === 0) {
      alert("No leads available to export.");
      return;
    }

    const headers = ['Company', 'Name', 'Website', 'Email', 'Phone', 'Address', 'Status', 'Bucket', 'Rating', 'ReviewCount', 'Source'];
    const csvContent = [
      headers.join(','),
      ...leadsToExport.map(l => [
        `"${l.company.replace(/"/g, '""')}"`,
        `"${l.name.replace(/"/g, '""')}"`,
        `"${(l.website || '').replace(/"/g, '""')}"`,
        `"${(l.email || '').replace(/"/g, '""')}"`,
        `"${(l.phone || '').replace(/"/g, '""')}"`,
        `"${l.address.replace(/"/g, '""')}"`,
        `"${l.status}"`,
        `"${l.bucket}"`,
        l.rating,
        l.reviewCount,
        `"${l.source}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `bugwise_leads_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].toLowerCase().split(',');
      
      const newLeads: Lead[] = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); 
        const row: any = {};
        headers.forEach((header, i) => {
          row[header.trim().replace(/"/g, '')] = (values[i] || '').trim().replace(/"/g, '');
        });

        return {
          id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          company: row.company || 'Unknown Entity',
          name: row.name || 'Business Owner',
          website: row.website || '',
          email: row.email || '',
          phone: row.phone || '',
          address: row.address || 'Imported Location',
          rating: parseFloat(row.rating) || 0,
          reviewCount: parseInt(row.reviewcount) || 0,
          source: row.source || 'CSV Import',
          status: 'New',
          bucket: (row.bucket as any) || 'Cold',
          isSaved: true,
          createdAt: new Date().toISOString(),
          audit: {
            gmbScore: 0,
            seoScore: 0,
            isClaimed: false,
            isClosed: false,
            hasWebsite: !!row.website,
            socialPresence: {},
            websiteDetails: {
              hasTitle: false,
              hasMetaKeywords: false,
              hasMetaDescription: false,
              hasContactPages: false,
              hasEmails: false,
              hasPhones: false,
              hasAdPixels: false,
            },
            recommendations: ["Imported Lead - Audit Pending"]
          }
        };
      });

      setLeads(prev => [...newLeads, ...prev]);
      alert(`Successfully imported ${newLeads.length} leads.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  // Lead CRUD
  const handleOpenLeadModal = (lead?: Lead) => {
    if (lead) {
      setEditingLead(lead);
      setLeadFormData({
        company: lead.company,
        name: lead.name,
        website: lead.website || '',
        email: lead.email || '',
        phone: lead.phone || '',
        address: lead.address,
        bucket: lead.bucket,
        source: lead.source
      });
    } else {
      setEditingLead(null);
      setLeadFormData({ company: '', name: 'Business Owner', website: '', email: '', phone: '', address: '', bucket: 'Cold', source: 'Manual Entry' });
    }
    setIsLeadModalOpen(true);
  };

  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLead) {
      setLeads(leads.map(l => l.id === editingLead.id ? { ...l, ...leadFormData } : l));
    } else {
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        ...leadFormData,
        status: 'New',
        isSaved: true,
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
        audit: {
          gmbScore: 0, seoScore: 0, isClaimed: false, isClosed: false, hasWebsite: !!leadFormData.website,
          socialPresence: {}, websiteDetails: {
            hasTitle: false, hasMetaKeywords: false, hasMetaDescription: false, hasContactPages: false, hasEmails: false, hasPhones: false, hasAdPixels: false
          }, recommendations: ["Manual Lead - Audit Pending"]
        }
      };
      setLeads([newLead, ...leads]);
    }
    setIsLeadModalOpen(false);
  };

  const handleStartDeepAudit = async (lead: Lead) => {
    setSelectedLeadForAudit(lead);
    setActiveTab('audit');
    setIsAuditing(true);
    
    const aiAudit = await deepAuditBusiness(lead);
    if (aiAudit) {
      const updatedLead = {
        ...lead,
        audit: {
          ...lead.audit!,
          seoScore: aiAudit.seoScore,
          gmbScore: aiAudit.gmbScore,
          isClaimed: aiAudit.isClaimed,
          recommendations: aiAudit.recommendations,
          vulnerabilities: aiAudit.vulnerabilities,
          socialPresence: {
            ...lead.audit?.socialPresence,
            ...aiAudit.socialLinks
          }
        }
      };
      // @ts-ignore
      updatedLead.audit.vulnerabilities = aiAudit.vulnerabilities;
      
      setLeads(leads.map(l => l.id === lead.id ? updatedLead : l));
      setSelectedLeadForAudit(updatedLead);
    }
    setIsAuditing(false);
  };

  const toggleSaveLead = (id: string) => {
    setLeads(leads.map(l => l.id === id ? { ...l, isSaved: !l.isSaved } : l));
  };

  const saveAllLeads = () => {
    setLeads(leads.map(l => ({ ...l, isSaved: true })));
    alert("All leads have been saved to the CRM.");
  };

  const filteredLeadsByBucket = useMemo(() => {
    let result = leads;
    if (activeTab === 'crm') result = result.filter(l => l.isSaved);
    if (activeBucket !== 'All') result = result.filter(l => l.bucket === activeBucket);
    
    // Custom List (Strategy) Filter
    if (activeListId !== 'All') {
      const strategy = savedCategories.find(s => s.id === activeListId);
      if (strategy) {
        result = result.filter(l => l.source === strategy.name || l.address.includes(strategy.location));
      }
    }
    
    // Core Filters
    if (filters.isClosed) result = result.filter(l => l.audit?.isClosed);
    if (filters.hasWebsite) result = result.filter(l => !!l.website);
    if (filters.hasPhone) result = result.filter(l => !!l.phone);
    if (filters.isClaimed) result = result.filter(l => l.audit?.isClaimed);

    // Website Signals
    if (filters.hasTitle) result = result.filter(l => l.audit?.websiteDetails.hasTitle);
    if (filters.hasMetaKeywords) result = result.filter(l => l.audit?.websiteDetails.hasMetaKeywords);
    if (filters.hasMetaDescription) result = result.filter(l => l.audit?.websiteDetails.hasMetaDescription);
    if (filters.hasContactPages) result = result.filter(l => l.audit?.websiteDetails.hasContactPages);
    if (filters.hasEmails) result = result.filter(l => l.audit?.websiteDetails.hasEmails);
    if (filters.hasPhones) result = result.filter(l => l.audit?.websiteDetails.hasPhones);
    if (filters.hasAdPixels) result = result.filter(l => l.audit?.websiteDetails.hasAdPixels);

    // Social Signals
    if (filters.hasFacebook) result = result.filter(l => !!l.audit?.socialPresence.facebook);
    if (filters.hasYoutube) result = result.filter(l => !!l.audit?.socialPresence.youtube);
    if (filters.hasTwitter) result = result.filter(l => !!l.audit?.socialPresence.twitter);
    if (filters.hasInstagram) result = result.filter(l => !!l.audit?.socialPresence.instagram);
    if (filters.hasLinkedin) result = result.filter(l => !!l.audit?.socialPresence.linkedin);

    return result;
  }, [leads, activeBucket, filters, activeTab, activeListId, savedCategories]);

  const removeLead = (id: string) => {
    setLeads(leads.filter(l => l.id !== id));
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedLeadIds.size} leads?`)) {
      setLeads(leads.filter(l => !selectedLeadIds.has(l.id)));
      setSelectedLeadIds(new Set());
    }
  };

  const toggleLeadSelection = (id: string) => {
    const next = new Set(selectedLeadIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedLeadIds(next);
  };

  const handleDownloadAudit = (lead: Lead) => {
    const element = document.getElementById('audit-report-pdf-template');
    if (!element) return;
    const opt = {
      margin: 5,
      filename: `Audit-${lead.company.replace(/\s/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // @ts-ignore
    html2pdf().from(element).set(opt).save();
  };

  // Strategy Management
  const handleOpenStrategyModal = (strat?: SavedCategory) => {
    if (strat) {
      setEditingStrategy(strat);
      setStrategyFormData({ name: strat.name, category: strat.category, location: strat.location, isAutoSync: strat.isAutoSync });
    } else {
      setEditingStrategy(null);
      setStrategyFormData({ name: '', category: '', location: '', isAutoSync: false });
    }
    setIsStrategyModalOpen(true);
  };

  const handleSaveStrategy = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStrategy) {
      setSavedCategories(savedCategories.map(s => s.id === editingStrategy.id ? { ...s, ...strategyFormData } : s));
    } else {
      const newStrat: SavedCategory = {
        id: `strat-${Date.now()}`,
        ...strategyFormData
      };
      setSavedCategories([newStrat, ...savedCategories]);
    }
    setIsStrategyModalOpen(false);
  };

  const handleDeleteStrategy = (id: string) => {
    if (confirm('Are you sure you want to delete this hunting strategy?')) {
      setSavedCategories(savedCategories.filter(s => s.id !== id));
      if (activeListId === id) setActiveListId('All');
    }
  };

  const runStrategy = (strat: SavedCategory) => {
    setCategory(strat.category);
    setLocation(strat.location);
    setActiveTab('leads');
    handleSearchLeads(undefined, strat.category, strat.location);
  };

  const getScoreColor = (score: number) => {
    if (score > 70) return 'text-emerald-500';
    if (score > 40) return 'text-amber-500';
    return 'text-rose-500';
  };

  const handleWriteAiEmail = async (lead: Lead) => {
    setSelectedLeadForEmail(lead);
    setIsWritingEmail(true);
    const draft = await generateEmailTemplate(lead, emailService, emailTone);
    setAiEmailDraft(draft);
    setIsWritingEmail(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <input type="file" ref={fileInputRef} onChange={handleImportCSV} accept=".csv" className="hidden" />

      {/* Manual Add Lead Modal */}
      {isLeadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[120] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                <h2 className="text-xl font-black text-slate-900">{editingLead ? 'Modify Lead Identity' : 'New CRM Entry'}</h2>
                <button onClick={() => setIsLeadModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><i className="fas fa-times text-xl"></i></button>
             </div>
             <form onSubmit={handleSaveLead} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Company Name</label>
                   <input required value={leadFormData.company} onChange={e => setLeadFormData({...leadFormData, company: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold" />
                </div>
                <div>
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Contact Person</label>
                   <input value={leadFormData.name} onChange={e => setLeadFormData({...leadFormData, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
                </div>
                <div>
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Website URL</label>
                   <input value={leadFormData.website} onChange={e => setLeadFormData({...leadFormData, website: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" placeholder="https://..." />
                </div>
                <div>
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Email</label>
                   <input type="email" value={leadFormData.email} onChange={e => setLeadFormData({...leadFormData, email: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
                </div>
                <div>
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Phone</label>
                   <input value={leadFormData.phone} onChange={e => setLeadFormData({...leadFormData, phone: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
                </div>
                <div className="md:col-span-2">
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Full Address</label>
                   <textarea required rows={2} value={leadFormData.address} onChange={e => setLeadFormData({...leadFormData, address: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" />
                </div>
                <div className="md:col-span-2">
                   <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Target Bucket</label>
                   <div className="flex space-x-2">
                      {['Cold', 'Warm', 'Hot', 'Archive'].map(b => (
                        <button key={b} type="button" onClick={() => setLeadFormData({...leadFormData, bucket: b as any})} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${leadFormData.bucket === b ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-400 hover:border-indigo-300'}`}>
                          {b}
                        </button>
                      ))}
                   </div>
                </div>
                <div className="md:col-span-2 pt-4">
                  <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
                    {editingLead ? 'Confirm Update' : 'Initialize CRM Entry'}
                  </button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* AI Writer Modal */}
      {selectedLeadForEmail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[130] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[85vh] animate-in zoom-in duration-300">
             <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30 shrink-0">
               <div className="flex items-center space-x-4">
                 <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-indigo-100"><i className="fas fa-pen-nib"></i></div>
                 <div>
                   <h2 className="text-2xl font-black text-slate-900 tracking-tight">AI Outreach Architect</h2>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Generating for {selectedLeadForEmail.company}</p>
                 </div>
               </div>
               <button onClick={() => { setSelectedLeadForEmail(null); setAiEmailDraft(null); }} className="w-10 h-10 rounded-xl hover:bg-slate-200 text-slate-400 flex items-center justify-center transition-all"><i className="fas fa-times text-xl"></i></button>
             </div>
             <div className="flex-1 overflow-y-auto p-10 flex flex-col lg:flex-row gap-10 custom-scrollbar">
              <div className="lg:w-1/3 space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-2 px-1">Selected Product/Service</label>
                    <select value={emailService} onChange={e => setEmailService(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none">
                       <option>GMB Optimization</option>
                       <option>SEO Services</option>
                       <option>Website Redesign</option>
                       <option>Reputation Management</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-2 px-1">Persuasion Tone</label>
                    <select value={emailTone} onChange={e => setEmailTone(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none">
                       <option>Professional</option>
                       <option>Casual</option>
                       <option>Direct & Urgent</option>
                    </select>
                 </div>
                 <button 
                  onClick={() => handleWriteAiEmail(selectedLeadForEmail)} 
                  disabled={isWritingEmail}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-black transition-all shadow-xl disabled:opacity-50"
                 >
                    {isWritingEmail ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-wand-magic-sparkles mr-2"></i>}
                    {isWritingEmail ? 'Synthesizing...' : 'Redraft Script'}
                 </button>
              </div>

              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col min-h-[400px]">
                 {aiEmailDraft ? (
                    <div className="space-y-6 flex-1 flex flex-col h-full animate-in fade-in slide-in-from-bottom-5">
                       <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Subject Line</p>
                          <p className="text-sm font-black text-slate-800">{aiEmailDraft.subject}</p>
                       </div>
                       <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex-1 overflow-y-auto font-medium text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                          {aiEmailDraft.body}
                       </div>
                       <div className="flex space-x-3">
                          <button className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700">Copy to Clipboard</button>
                       </div>
                    </div>
                 ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-40">
                       <i className="fas fa-feather text-6xl mb-6 text-slate-300"></i>
                       <p className="text-sm font-bold text-slate-400">Your AI-generated outreach script will appear here once triggered.</p>
                    </div>
                 )}
              </div>
            </div>
           </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Lead Intelligence Hub</h2>
          <p className="text-slate-500 font-medium">Manage discovered businesses, organize targeted lists, and handle CSV operations.</p>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={() => fileInputRef.current?.click()} className="bg-white border border-slate-200 text-slate-600 px-6 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center space-x-2">
              <i className="fas fa-file-import text-indigo-500"></i>
              <span>Import CSV</span>
           </button>
           <button onClick={handleExportCSV} className="bg-white border border-slate-200 text-slate-600 px-6 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center space-x-2">
              <i className="fas fa-file-export text-indigo-500"></i>
              <span>Export CSV</span>
           </button>
           <button onClick={() => handleOpenLeadModal()} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2">
              <i className="fas fa-user-plus"></i>
              <span>Add Entry</span>
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar & Custom Lists */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl space-y-8">
             <div>
                <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Saved Lead Lists</h3>
                <div className="space-y-2">
                   <button 
                    onClick={() => setActiveListId('All')}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-xs transition-all ${activeListId === 'All' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                   >
                     <div className="flex items-center space-x-3">
                        <i className="fas fa-list-ul"></i>
                        <span>Primary Database</span>
                     </div>
                     <span className="text-[9px] opacity-60">{leads.filter(l => l.isSaved).length}</span>
                   </button>
                   {savedCategories.map(strat => (
                      <button 
                        key={strat.id}
                        onClick={() => { setActiveListId(strat.id); setActiveTab('crm'); }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-xs transition-all group ${activeListId === strat.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                      >
                        <div className="flex items-center space-x-3">
                           <i className="fas fa-folder-open opacity-60"></i>
                           <span className="truncate">{strat.name}</span>
                        </div>
                        <i className="fas fa-circle text-[4px] text-indigo-400 animate-pulse"></i>
                      </button>
                   ))}
                   <button onClick={() => handleOpenStrategyModal()} className="w-full py-3 mt-4 border border-dashed border-slate-700 rounded-xl text-slate-500 font-bold text-[10px] uppercase hover:border-indigo-500 hover:text-indigo-400 transition-all">
                      Create New Category
                   </button>
                </div>
             </div>

             <div>
                <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Pipeline Buckets</h3>
                <div className="space-y-2">
                   {['All', 'Cold', 'Warm', 'Hot'].map(b => (
                      <button 
                        key={b}
                        onClick={() => setActiveBucket(b as any)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-xs transition-all ${activeBucket === b ? 'bg-slate-800 text-indigo-400 border border-slate-700 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                         <i className={`fas ${b === 'Cold' ? 'fa-snowflake' : b === 'Warm' ? 'fa-sun' : b === 'Hot' ? 'fa-fire' : 'fa-globe'} text-[10px]`}></i>
                         <span>{b} Pipeline</span>
                      </button>
                   ))}
                </div>
             </div>
          </div>

          {/* Discovery Filter Controls */}
          <div className="bg-white p-7 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Quality Assurance Filters</h3>
            <div className="grid grid-cols-2 gap-3">
               {[
                 { label: 'Website', key: 'hasWebsite', icon: 'fa-globe' },
                 { label: 'Contactable', key: 'hasPhone', icon: 'fa-phone' },
                 { label: 'Unclaimed', key: 'isClaimed', icon: 'fa-lock-open', invert: true },
                 { label: 'Operational', key: 'isClosed', icon: 'fa-check', invert: true }
               ].map(f => (
                 <button 
                  key={f.key}
                  onClick={() => toggleFilter(f.key as any)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all space-y-2 ${filters[f.key as keyof typeof filters] ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100'}`}
                 >
                    <i className={`fas ${f.icon} text-xs`}></i>
                    <span className="text-[9px] font-black uppercase tracking-tighter">{f.label}</span>
                 </button>
               ))}
            </div>
          </div>
        </div>

        {/* Lead Workspace */}
        <div className="lg:col-span-3 bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[700px]">
          <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/20">
             <div className="flex space-x-8">
                {[
                  { id: 'leads', label: 'Discovery Engine' },
                  { id: 'crm', label: 'Lead CRM' },
                  { id: 'audit', label: 'Intelligence Reports' }
                ].map(t => (
                  <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`text-xs font-black uppercase tracking-widest pb-4 border-b-2 transition-all ${activeTab === t.id ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
                    {t.label}
                  </button>
                ))}
             </div>
             
             {/* Bulk Action Controls */}
             {selectedLeadIds.size > 0 && (
                <div className="flex items-center space-x-3 bg-indigo-50 px-4 py-2 rounded-2xl animate-in slide-in-from-right-10">
                   <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{selectedLeadIds.size} Selected</span>
                   <div className="h-4 w-[1px] bg-indigo-200"></div>
                   <button onClick={handleBulkDelete} className="text-rose-500 hover:text-rose-700 text-xs transition-all"><i className="fas fa-trash-alt"></i></button>
                </div>
             )}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
             {activeTab === 'leads' && (
                <div className="p-10 space-y-10">
                   <div className="max-w-3xl mx-auto space-y-6">
                      <div className="bg-indigo-50/50 p-10 rounded-[3rem] border border-indigo-100/50">
                         <h3 className="text-xl font-black text-indigo-900 mb-6 text-center">Execute Deep Search Strategy</h3>
                         <form onSubmit={handleSearchLeads} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative group">
                               <i className="fas fa-rocket absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400 group-focus-within:text-indigo-600"></i>
                               <input 
                                value={category} 
                                onChange={e => setCategory(e.target.value)}
                                placeholder="Business Niche (e.g. Lawyers)" 
                                className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold" 
                               />
                            </div>
                            <div className="relative group">
                               <i className="fas fa-location-dot absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400 group-focus-within:text-indigo-600"></i>
                               <input 
                                value={location} 
                                onChange={e => setLocation(e.target.value)}
                                placeholder="Target Geo (e.g. London)" 
                                className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold" 
                               />
                            </div>
                            <button disabled={isSearching} type="submit" className="md:col-span-2 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all disabled:opacity-50">
                               {isSearching ? <><i className="fas fa-circle-notch fa-spin mr-2"></i>Scanning Intelligence Node...</> : 'Fire Discovery Sequence'}
                            </button>
                         </form>
                      </div>
                   </div>

                   {leads.length > 0 && (
                      <div className="space-y-6 animate-in fade-in duration-700">
                         <div className="flex items-center justify-between px-2">
                            <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">Extracted Leads Pool</h3>
                            <button onClick={saveAllLeads} className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Move All to CRM</button>
                         </div>
                         <div className="overflow-hidden border border-slate-100 rounded-3xl">
                            <table className="w-full text-left">
                               <thead className="bg-slate-50/50">
                                  <tr>
                                     <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Business Detail</th>
                                     <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Web Health</th>
                                     <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Commit</th>
                                  </tr>
                               </thead>
                               <tbody className="divide-y divide-slate-50">
                                  {leads.filter(l => !l.isSaved).map(lead => (
                                     <tr key={lead.id} className="hover:bg-indigo-50/30 transition-all group">
                                        <td className="px-10 py-4">
                                           <div className="flex items-center space-x-4">
                                              <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center font-bold text-indigo-400 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                                 {lead.company[0]}
                                              </div>
                                              <div>
                                                 <p className="font-black text-slate-800 text-sm">{lead.company}</p>
                                                 <p className="text-[10px] text-slate-400 font-bold uppercase truncate max-w-[200px]">{lead.address}</p>
                                              </div>
                                           </div>
                                        </td>
                                        <td className="px-10 py-4 text-center">
                                           <div className={`text-lg font-black ${getScoreColor(lead.audit?.seoScore || 0)}`}>{lead.audit?.seoScore}%</div>
                                           <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Discovery Index</div>
                                        </td>
                                        <td className="px-10 py-4 text-right">
                                           <button onClick={() => toggleSaveLead(lead.id)} className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center">
                                              <i className="fas fa-arrow-right"></i>
                                           </button>
                                        </td>
                                     </tr>
                                  ))}
                               </tbody>
                            </table>
                         </div>
                      </div>
                   )}
                </div>
             )}

             {activeTab === 'crm' && (
                <div className="flex flex-col h-full">
                   <table className="w-full text-left flex-1">
                      <thead className="bg-slate-50/50 border-b border-slate-100 sticky top-0 z-20">
                        <tr>
                           <th className="px-8 py-5 w-10">
                              <input 
                                type="checkbox" 
                                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                checked={filteredLeadsByBucket.length > 0 && selectedLeadIds.size === filteredLeadsByBucket.length}
                                onChange={(e) => {
                                   if (e.target.checked) {
                                      setSelectedLeadIds(new Set(filteredLeadsByBucket.map(l => l.id)));
                                   } else {
                                      setSelectedLeadIds(new Set());
                                   }
                                }}
                              />
                           </th>
                           <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Organization & Lead</th>
                           <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Contact Intel</th>
                           <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Health</th>
                           <th className="px-10 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Operations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredLeadsByBucket.map(lead => (
                           <tr key={lead.id} className="hover:bg-indigo-50/20 transition-all group">
                              <td className="px-8 py-4">
                                 <input 
                                    type="checkbox" 
                                    className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    checked={selectedLeadIds.has(lead.id)}
                                    onChange={() => toggleLeadSelection(lead.id)}
                                 />
                              </td>
                              <td className="px-10 py-4">
                                 <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center font-black text-indigo-600 text-lg group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                       {lead.company[0]}
                                    </div>
                                    <div>
                                       <p className="font-black text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">{lead.company}</p>
                                       <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">{lead.bucket} Bucket</p>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-10 py-4">
                                 <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-700 flex items-center space-x-2">
                                       <i className="fas fa-envelope text-slate-300 w-4"></i>
                                       <span>{lead.email || 'N/A'}</span>
                                    </p>
                                    <p className="text-xs font-bold text-slate-500 flex items-center space-x-2">
                                       <i className="fas fa-phone text-slate-300 w-4"></i>
                                       <span>{lead.phone || 'N/A'}</span>
                                    </p>
                                 </div>
                              </td>
                              <td className="px-10 py-4 text-center">
                                 <div className={`text-xl font-black ${getScoreColor(lead.audit?.seoScore || 0)}`}>{lead.audit?.seoScore}%</div>
                                 <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Integrity</div>
                              </td>
                              <td className="px-10 py-4 text-right">
                                 <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleWriteAiEmail(lead)} className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center hover:bg-black" title="AI Outreach">
                                       <i className="fas fa-paper-plane text-xs"></i>
                                    </button>
                                    <button onClick={() => handleStartDeepAudit(lead)} className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white" title="Deep Audit">
                                       <i className="fas fa-chart-line text-xs"></i>
                                    </button>
                                    <button onClick={() => handleOpenLeadModal(lead)} className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:text-indigo-600" title="Edit Detail">
                                       <i className="fas fa-edit text-xs"></i>
                                    </button>
                                    <button onClick={() => removeLead(lead.id)} className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 hover:text-rose-600 flex items-center justify-center" title="Remove Entry">
                                       <i className="fas fa-trash-alt text-xs"></i>
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                        {filteredLeadsByBucket.length === 0 && (
                           <tr>
                              <td colSpan={5} className="py-32 text-center opacity-40">
                                 <i className="fas fa-database text-6xl mb-6 text-slate-200"></i>
                                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No CRM data matched your criteria</p>
                              </td>
                           </tr>
                        )}
                      </tbody>
                   </table>
                </div>
             )}

             {activeTab === 'audit' && (
                <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-5">
                  {!selectedLeadForAudit ? (
                    <div className="p-20 text-center border-4 border-dashed border-slate-100 rounded-[3rem] py-40 opacity-40">
                       <i className="fas fa-search-plus text-5xl text-slate-200 mb-6"></i>
                       <h2 className="text-2xl font-black text-slate-800">No Lead Selected</h2>
                       <p className="text-slate-400 font-medium">Select a lead from the discovery list or CRM to start a deep audit.</p>
                    </div>
                  ) : isAuditing ? (
                    <div className="p-20 text-center py-40">
                       <i className="fas fa-circle-notch fa-spin text-5xl text-indigo-600 mb-6"></i>
                       <h2 className="text-2xl font-black text-slate-800">Analyzing Intelligence Node...</h2>
                       <p className="text-slate-400 font-medium italic">Gemini AI is currently scanning the business's digital ecosystem.</p>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl shadow-indigo-100"><i className="fas fa-microscope"></i></div>
                            <div>
                               <h2 className="text-4xl font-black text-slate-900 tracking-tight">{selectedLeadForAudit.company}</h2>
                               <div className="flex items-center space-x-3 mt-1">
                                  <span className="text-slate-500 font-bold uppercase text-xs tracking-widest">{selectedLeadForAudit.address}</span>
                                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                  <a href={selectedLeadForAudit.website} target="_blank" rel="noreferrer" className="text-indigo-600 font-black text-xs uppercase hover:underline">{selectedLeadForAudit.website?.replace('https://', '')}</a>
                               </div>
                            </div>
                         </div>
                         <div className="flex space-x-3">
                            <button onClick={() => handleDownloadAudit(selectedLeadForAudit)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black shadow-xl transition-all flex items-center space-x-3 active:scale-95">
                               <i className="fas fa-file-pdf"></i>
                               <span>Generate Intelligence PDF</span>
                            </button>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                         {[
                           { label: 'Search Optimization', score: selectedLeadForAudit.audit?.seoScore || 0, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                           { label: 'GMB Integrity', score: selectedLeadForAudit.audit?.gmbScore || 0, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                           { label: 'Review Authority', score: Math.round((selectedLeadForAudit.rating || 0) * 20), color: 'text-amber-600', bg: 'bg-amber-50' },
                           { label: 'Social Velocity', score: Object.values(selectedLeadForAudit.audit?.socialPresence || {}).filter(v => !!v).length * 20, color: 'text-rose-600', bg: 'bg-rose-50' }
                         ].map((kpi, i) => (
                           <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center text-center">
                              <div className={`w-24 h-24 rounded-full ${kpi.bg} flex flex-col items-center justify-center relative mb-4`}>
                                 <span className={`text-3xl font-black ${kpi.color}`}>{kpi.score}%</span>
                              </div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{kpi.label}</p>
                           </div>
                         ))}
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                         <div className="lg:col-span-2 space-y-8">
                            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                               <div className="px-10 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                                  <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest">Growth Recommendations</h3>
                                  <span className="text-[10px] font-black text-indigo-600 uppercase">AI Generated</span>
                               </div>
                               <div className="p-10 space-y-4">
                                  {selectedLeadForAudit.audit?.recommendations.map((rec, i) => (
                                    <div key={i} className="flex items-start space-x-4 bg-slate-50 p-5 rounded-2xl border border-slate-100 group hover:border-indigo-300 transition-all">
                                       <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">{i+1}</div>
                                       <p className="text-sm font-bold text-slate-700 leading-relaxed">{rec}</p>
                                    </div>
                                  ))}
                               </div>
                            </div>

                            <div className="bg-rose-50 rounded-[2.5rem] border border-rose-100 shadow-sm overflow-hidden">
                               <div className="px-10 py-6 bg-rose-100/50 border-b border-rose-100 flex items-center justify-between">
                                  <h3 className="text-sm font-black uppercase text-rose-800 tracking-widest">Detected Vulnerabilities</h3>
                                  <i className="fas fa-exclamation-triangle text-rose-400"></i>
                               </div>
                               <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {(selectedLeadForAudit.audit as any)?.vulnerabilities?.map((vuln: string, i: number) => (
                                    <div key={i} className="flex items-center space-x-3">
                                       <i className="fas fa-times-circle text-rose-500"></i>
                                       <span className="text-xs font-black text-rose-700 uppercase tracking-tight">{vuln}</span>
                                    </div>
                                  ))}
                                  {!(selectedLeadForAudit.audit as any)?.vulnerabilities && (
                                     <p className="text-xs font-bold text-rose-400 italic">No critical technical vulnerabilities identified in initial scan.</p>
                                  )}
                               </div>
                            </div>
                         </div>

                         <div className="space-y-8">
                            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                               <h3 className="text-sm font-black uppercase text-slate-800 tracking-widest border-b border-slate-50 pb-4">Social Connectivity</h3>
                               <div className="grid grid-cols-1 gap-4">
                                  {Object.entries(selectedLeadForAudit.audit?.socialPresence || {}).map(([key, value]) => (
                                    <div key={key} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${value ? 'bg-indigo-50 border-indigo-100' : 'bg-slate-50 border-slate-100 opacity-50'}`}>
                                       <div className="flex items-center space-x-3">
                                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${key === 'facebook' ? 'bg-[#1877F2]' : key === 'instagram' ? 'bg-[#E4405F]' : key === 'linkedin' ? 'bg-[#0A66C2]' : key === 'youtube' ? 'bg-[#FF0000]' : 'bg-slate-900'}`}>
                                             <i className={`fab fa-${key}`}></i>
                                          </div>
                                          <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest">{key}</span>
                                       </div>
                                       {value ? (
                                          <a href={value as string} target="_blank" rel="noreferrer" className="text-indigo-600"><i className="fas fa-external-link-alt text-xs"></i></a>
                                       ) : (
                                          <i className="fas fa-minus text-slate-300"></i>
                                       )}
                                    </div>
                                  ))}
                               </div>
                            </div>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
             )}
            
            {activeTab === 'campaigns' && (
              <div className="p-10 space-y-6">
                 <h2 className="text-2xl font-black text-slate-800">Campaign Sequences</h2>
                 <div className="grid grid-cols-2 gap-6">
                    {campaigns.map(camp => (
                      <div key={camp.id} className="p-8 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm hover:border-indigo-300 transition-all">
                         <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-50 px-3 py-1 rounded-lg">{camp.type} Outreach</span>
                            <span className="text-[10px] font-black uppercase text-slate-400">{camp.status}</span>
                         </div>
                         <p className="font-black text-slate-900 text-lg mb-4">{camp.name}</p>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationDashboard;
