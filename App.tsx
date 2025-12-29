
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BugList from './components/BugList';
import BugForm from './components/BugForm';
import BugDetails from './components/BugDetails';
import ProjectList from './components/ProjectList';
import TeamManagement from './components/TeamManagement';
import ClientList from './components/ClientList';
import InvoiceList from './components/InvoiceList';
import AutomationDashboard from './components/AutomationDashboard';
import BrandList from './components/BrandList';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { initialBugs, initialProjects, initialUsers, initialClients, initialInvoices, initialBrands } from './data/mockData';
import { Bug, BugStatus, Comment, Project, User, Client, Invoice, Brand, InvoiceStatus, AppSettings, Campaign, Lead } from './types';

const defaultSettings: AppSettings = {
  smtp: {
    host: '',
    port: '587',
    user: '',
    pass: '',
    fromEmail: '',
    useTls: true
  },
  whatsapp: {
    phoneNumberId: '',
    accessToken: '',
    businessAccountId: '',
    defaultTemplate: 'hello_world'
  }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bugs, setBugs] = useState<Bug[]>(initialBugs);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem('bugwise_campaigns');
    return saved ? JSON.parse(saved) : [];
  });
  const [brands, setBrands] = useState<Brand[]>(() => {
    const saved = localStorage.getItem('bugwise_brands');
    return saved ? JSON.parse(saved) : initialBrands;
  });
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('bugwise_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedBug, setSelectedBug] = useState<Bug | null>(null);
  const [filterProjectId, setFilterProjectId] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('bugwise_brands', JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    localStorage.setItem('bugwise_settings', JSON.stringify(settings));
  }, [settings]);

  // Load user from storage if needed
  useEffect(() => {
    const savedUser = localStorage.getItem('bugwise_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('bugwise_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('bugwise_user');
  };

  const handleReportBug = (newBug: Bug) => {
    setBugs([newBug, ...bugs]);
    setActiveTab('bugs');
  };

  const handleUpdateStatus = (id: string, status: BugStatus) => {
    setBugs(bugs.map(b => b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b));
    if (selectedBug && selectedBug.id === id) {
      setSelectedBug({ ...selectedBug, status, updatedAt: new Date().toISOString() });
    }
  };

  const handleAddComment = (id: string, comment: Comment) => {
    setBugs(bugs.map(b => b.id === id ? { ...b, comments: [...b.comments, comment], updatedAt: new Date().toISOString() } : b));
    if (selectedBug && selectedBug.id === id) {
      setSelectedBug({ ...selectedBug, comments: [...selectedBug.comments, comment], updatedAt: new Date().toISOString() });
    }
  };

  const handleViewProject = (project: Project) => {
    setFilterProjectId(project.id);
    setActiveTab('bugs');
  };

  const handleAddProject = (project: Project) => {
    setProjects([...projects, project]);
  };

  const handleAddUser = (user: User) => {
    setUsers([...users, user]);
  };

  const handleAddClient = (client: Client) => {
    setClients([...clients, client]);
  };

  const handleAddInvoice = (invoice: Invoice) => {
    setInvoices([invoice, ...invoices]);
  };

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status } : inv));
  };

  const handleAddBrand = (brand: Brand) => {
    setBrands([brand, ...brands]);
  };

  const handleUpdateBrand = (updated: Brand) => {
    setBrands(brands.map(b => b.id === updated.id ? updated : b));
  };

  const handleDeleteBrand = (id: string) => {
    setBrands(brands.filter(b => b.id !== id));
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
  };

  const filteredBugs = filterProjectId 
    ? bugs.filter(b => b.projectId === filterProjectId)
    : bugs;

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={(tab) => {
        setActiveTab(tab);
        if (tab !== 'bugs') setFilterProjectId(null);
      }}
      currentUser={currentUser}
      onLogout={handleLogout}
    >
      {activeTab === 'dashboard' && (
        <Dashboard 
          bugs={bugs} 
          projects={projects} 
          clients={clients} 
          invoices={invoices} 
          campaigns={campaigns} 
        />
      )}
      
      {activeTab === 'projects' && (
        <ProjectList 
          projects={projects} 
          bugs={bugs} 
          users={users}
          onViewProject={handleViewProject} 
          currentUser={currentUser}
          onAddProject={handleAddProject}
        />
      )}

      {activeTab === 'brands' && (
        <BrandList 
          brands={brands} 
          onAddBrand={handleAddBrand} 
          onUpdateBrand={handleUpdateBrand} 
          onDeleteBrand={handleDeleteBrand} 
        />
      )}

      {activeTab === 'team' && (
        <TeamManagement users={users} onAddUser={handleAddUser} />
      )}

      {activeTab === 'clients' && (
        <ClientList clients={clients} onAddClient={handleAddClient} />
      )}

      {activeTab === 'invoices' && (
        <InvoiceList 
          invoices={invoices} 
          clients={clients} 
          projects={projects}
          brands={brands}
          onAddInvoice={handleAddInvoice}
          onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
        />
      )}

      {(activeTab === 'automations' || activeTab === 'leads') && (
        <AutomationDashboard defaultTab={activeTab === 'leads' ? 'crm' : 'leads'} />
      )}

      {activeTab === 'bugs' && (
        <div className="space-y-6">
          {filterProjectId && (
            <div className="bg-indigo-50 px-6 py-3 rounded-xl flex items-center justify-between border border-indigo-100 shadow-sm animate-in slide-in-from-top duration-300">
              <span className="text-sm text-indigo-700 font-bold">
                <i className="fas fa-filter mr-2"></i>
                Filtering by Project: <span className="text-indigo-900">{projects.find(p => p.id === filterProjectId)?.name}</span>
              </span>
              <button 
                onClick={() => setFilterProjectId(null)}
                className="text-indigo-600 hover:text-indigo-800 text-xs font-black uppercase tracking-widest bg-white px-3 py-1 rounded-lg border border-indigo-200 transition-all hover:shadow-md"
              >
                Clear
              </button>
            </div>
          )}
          <BugList 
            bugs={filteredBugs} 
            onViewDetails={setSelectedBug} 
          />
        </div>
      )}

      {activeTab === 'create' && (
        <BugForm 
          existingBugs={bugs} 
          projects={projects}
          currentUser={currentUser}
          onSubmit={handleReportBug} 
        />
      )}

      {activeTab === 'settings' && (
        <Settings 
          settings={settings} 
          onUpdateSettings={handleUpdateSettings} 
        />
      )}

      {selectedBug && (
        <BugDetails 
          bug={selectedBug} 
          currentUser={currentUser}
          onUpdateStatus={handleUpdateStatus}
          onAddComment={handleAddComment}
          onClose={() => setSelectedBug(null)}
        />
      )}
    </Layout>
  );
};

export default App;
