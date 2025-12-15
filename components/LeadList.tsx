import React, { useState } from 'react';
import { Lead, LeadStatus } from '../types';
import { MoreHorizontal, Mail, Sparkles, Trash2, CheckCircle, Clock, Copy, X } from 'lucide-react';
import { enrichLeadData, generateEmail } from '../services/gemini';

interface LeadListProps {
  leads: Lead[];
  onUpdateLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
}

const LeadList: React.FC<LeadListProps> = ({ leads, onUpdateLead, onDeleteLead }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [generatedEmailContent, setGeneratedEmailContent] = useState<string | null>(null);
  const [emailTone, setEmailTone] = useState<'professional' | 'friendly' | 'urgent'>('professional');

  const handleEnrich = async (lead: Lead) => {
    setIsEnriching(true);
    const enrichedData = await enrichLeadData(lead.company, lead.website);
    onUpdateLead({ ...lead, ...enrichedData });
    setIsEnriching(false);
  };

  const handleGenerateEmail = async (lead: Lead) => {
    setIsGeneratingEmail(true);
    const content = await generateEmail(lead, emailTone);
    setGeneratedEmailContent(content);
    setIsGeneratingEmail(false);
  };

  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-700';
      case LeadStatus.CONTACTED: return 'bg-yellow-100 text-yellow-700';
      case LeadStatus.QUALIFIED: return 'bg-emerald-100 text-emerald-700';
      case LeadStatus.CONVERTED: return 'bg-purple-100 text-purple-700';
      case LeadStatus.LOST: return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6">
      {/* List View */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <h3 className="font-semibold text-slate-700">All Leads ({leads.length})</h3>
            <div className="text-sm text-slate-500">Sorted by: Newest</div>
        </div>
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Company</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Score</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr 
                  key={lead.id} 
                  onClick={() => setSelectedLead(lead)}
                  className={`hover:bg-indigo-50/50 cursor-pointer transition-colors ${selectedLead?.id === lead.id ? 'bg-indigo-50' : ''}`}
                >
                  <td className="p-4">
                    <div className="font-medium text-slate-900">{lead.name}</div>
                    <div className="text-xs text-slate-400">{lead.email || 'No email'}</div>
                  </td>
                  <td className="p-4 text-slate-600">{lead.company}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500" style={{ width: `${lead.score || 0}%` }}></div>
                        </div>
                        <span className="text-xs text-slate-500">{lead.score}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={(e) => { e.stopPropagation(); onDeleteLead(lead.id); }} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {leads.length === 0 && (
            <div className="p-12 text-center text-slate-400">
                No leads found. Go to Discovery to find some!
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      {selectedLead ? (
        <div className="w-96 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col overflow-hidden animate-slide-in-right">
          <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-start">
             <div>
                <h2 className="text-xl font-bold text-slate-900">{selectedLead.name}</h2>
                <p className="text-slate-500 text-sm">{selectedLead.company}</p>
             </div>
             <button onClick={() => setSelectedLead(null)} className="text-slate-400 hover:text-slate-600">
                 <X className="w-5 h-5"/>
             </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Status Section */}
            <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Status</label>
                <select 
                    value={selectedLead.status}
                    onChange={(e) => onUpdateLead({ ...selectedLead, status: e.target.value as LeadStatus })}
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white"
                >
                    {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {/* AI Enrichment Section */}
            <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-indigo-900 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-indigo-600" /> AI Insights
                    </h4>
                    <button 
                        onClick={() => handleEnrich(selectedLead)}
                        disabled={isEnriching}
                        className="text-xs bg-white text-indigo-600 px-3 py-1 rounded-full border border-indigo-200 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                    >
                        {isEnriching ? 'Analyzing...' : 'Enrich Data'}
                    </button>
                </div>
                <div className="space-y-2 text-sm">
                    <div>
                        <span className="text-indigo-400 block text-xs uppercase font-bold">Industry</span>
                        <span className="text-indigo-900">{selectedLead.industry || 'Not enriched yet'}</span>
                    </div>
                    <div>
                        <span className="text-indigo-400 block text-xs uppercase font-bold">Pain Points</span>
                        {selectedLead.painPoints && selectedLead.painPoints.length > 0 ? (
                            <ul className="list-disc list-inside text-indigo-900 pl-1">
                                {selectedLead.painPoints.map((p, i) => <li key={i}>{p}</li>)}
                            </ul>
                        ) : (
                            <span className="text-indigo-900 italic opacity-60">Run enrichment to identify pain points.</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Email Generator */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Outreach</label>
                    <select 
                        value={emailTone} 
                        onChange={(e) => setEmailTone(e.target.value as any)}
                        className="text-xs p-1 border rounded bg-white"
                    >
                        <option value="professional">Professional</option>
                        <option value="friendly">Friendly</option>
                        <option value="urgent">Urgent</option>
                    </select>
                </div>
                <button 
                    onClick={() => handleGenerateEmail(selectedLead)}
                    disabled={isGeneratingEmail}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-70"
                >
                    {isGeneratingEmail ? <Clock className="w-4 h-4 animate-spin"/> : <Mail className="w-4 h-4" />}
                    Generate Draft
                </button>
            </div>

            {generatedEmailContent && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 relative group">
                    <button 
                        onClick={() => {navigator.clipboard.writeText(generatedEmailContent);}}
                        className="absolute top-2 right-2 p-1 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Copy to clipboard"
                    >
                        <Copy className="w-4 h-4" />
                    </button>
                    <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">Draft Preview</h5>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{generatedEmailContent}</p>
                </div>
            )}
            
            <div className="pt-4 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Notes</label>
                <textarea 
                    className="w-full p-3 bg-slate-50 border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                    rows={4}
                    defaultValue={selectedLead.notes || ''}
                    onBlur={(e) => onUpdateLead({ ...selectedLead, notes: e.target.value })}
                />
            </div>

          </div>
        </div>
      ) : (
        <div className="w-96 bg-slate-50 rounded-xl border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-center p-8">
            Select a lead to view details and use AI tools.
        </div>
      )}
    </div>
  );
};

export default LeadList;