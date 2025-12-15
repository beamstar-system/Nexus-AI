import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, Compass, Settings, Plus, UserCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Discovery from './components/Discovery';
import LeadList from './components/LeadList';
import { Lead, LeadStatus, ViewState } from './types';

// Mock Data
const MOCK_LEADS: Lead[] = [
  { id: '1', name: 'Alice Freeman', company: 'TechNova', status: LeadStatus.NEW, score: 65, email: 'alice@technova.io', notes: 'Interested in automation.' },
  { id: '2', name: 'Bob Smith', company: 'LogiChain', status: LeadStatus.CONTACTED, score: 80, email: 'b.smith@logichain.com', industry: 'Logistics', painPoints: ['Tracking efficiency', 'Driver turnover'] },
  { id: '3', name: 'Sarah Lee', company: 'GreenEarth', status: LeadStatus.QUALIFIED, score: 92, email: 'sarah@greenearth.org', website: 'https://greenearth.org' },
  { id: '4', name: 'David Kim', company: 'NextGen Retail', status: LeadStatus.LOST, score: 20 },
  { id: '5', name: 'Elena Rodriguez', company: 'FinServe', status: LeadStatus.CONVERTED, score: 100 },
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadCompany, setNewLeadCompany] = useState('');

  const handleAddLead = (lead: Lead) => {
    setLeads([lead, ...leads]);
    setView('leads'); // Switch to list view to see it
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newLeadName || !newLeadCompany) return;
    
    handleAddLead({
        id: crypto.randomUUID(),
        name: newLeadName,
        company: newLeadCompany,
        status: LeadStatus.NEW,
        score: 10
    });
    setNewLeadName('');
    setNewLeadCompany('');
    setShowAddModal(false);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleDeleteLead = (id: string) => {
      setLeads(leads.filter(l => l.id !== id));
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 transition-all duration-300">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">N</span>
          </div>
          <span className="font-bold text-white text-lg tracking-tight">Nexus AI</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <NavItem icon={<Compass size={20} />} label="Discovery" active={view === 'discovery'} onClick={() => setView('discovery')} />
          <NavItem icon={<Users size={20} />} label="Leads" active={view === 'leads'} onClick={() => setView('leads')} badge={leads.length} />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <button className="flex items-center gap-3 text-sm hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-slate-800">
                <UserCircle size={20} />
                <span>Admin User</span>
           </button>
           <button className="flex items-center gap-3 text-sm hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-slate-800 mt-1">
                <Settings size={20} />
                <span>Settings</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 z-20">
          <h1 className="text-xl font-bold text-slate-800 capitalize">{view}</h1>
          <div className="flex items-center gap-4">
             <button 
                onClick={() => setShowAddModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95"
             >
                <Plus size={16} /> Add Lead
             </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8 relative">
          {view === 'dashboard' && <Dashboard leads={leads} />}
          {view === 'discovery' && <Discovery onAddLead={handleAddLead} />}
          {view === 'leads' && <LeadList leads={leads} onUpdateLead={handleUpdateLead} onDeleteLead={handleDeleteLead} />}
        </div>

        {/* Manual Add Modal */}
        {showAddModal && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 transform transition-all scale-100">
                    <h2 className="text-xl font-bold mb-4">Add New Lead</h2>
                    <form onSubmit={handleManualAdd} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                            <input autoFocus type="text" className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newLeadName} onChange={e => setNewLeadName(e.target.value)} required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newLeadCompany} onChange={e => setNewLeadCompany(e.target.value)} required />
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Add Lead</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void; badge?: number }> = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${
      active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium text-sm">{label}</span>
    </div>
    {badge !== undefined && (
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'}`}>
            {badge}
        </span>
    )}
  </button>
);

export default App;