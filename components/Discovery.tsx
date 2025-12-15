import React, { useState } from 'react';
import { Search, Loader2, Plus, Globe, ExternalLink } from 'lucide-react';
import { discoverLeads } from '../services/gemini';
import { DiscoveryResult, Lead, LeadStatus } from '../types';

interface DiscoveryProps {
  onAddLead: (lead: Lead) => void;
}

const Discovery: React.FC<DiscoveryProps> = ({ onAddLead }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<DiscoveryResult[]>([]);
  const [sources, setSources] = useState<string[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setResults([]);
    setSources([]);

    const { results: newResults, sources: newSources } = await discoverLeads(query);
    
    setResults(newResults);
    setSources(newSources);
    setIsSearching(false);
  };

  const handleAddFromDiscovery = (item: DiscoveryResult) => {
    const newLead: Lead = {
      id: crypto.randomUUID(),
      name: "Decision Maker", // Placeholder
      company: item.companyName,
      website: item.website,
      status: LeadStatus.NEW,
      notes: `Discovered via AI. Description: ${item.description}`,
      score: 50,
      lastInteraction: new Date().toISOString().split('T')[0]
    };
    onAddLead(newLead);
    // Optionally remove from list or show success state
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold text-slate-900">AI Lead Discovery</h2>
        <p className="text-slate-500">Describe your target audience, and Gemini will find potential companies for you.</p>
      </div>

      <form onSubmit={handleSearch} className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'SaaS startups in Austin dealing with logistics' or 'Coffee roasters in Portland'"
          className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg transition-all"
        />
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="absolute inset-y-2 right-2 px-6 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
        >
          {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Find Leads'}
        </button>
      </form>

      {/* Sources Display if available */}
      {sources.length > 0 && (
        <div className="text-xs text-slate-400 flex flex-wrap gap-2 items-center">
            <span>Sources:</span>
            {sources.slice(0, 3).map((src, i) => (
                <a key={i} href={src} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-500 underline truncate max-w-[200px]">{src}</a>
            ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {results.map((item, index) => (
          <div key={index} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-slate-800">{item.companyName}</h3>
                {item.website && (
                  <a href={item.website} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-500">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
              <p className="text-slate-600 text-sm mb-4 line-clamp-3">{item.description}</p>
            </div>
            <button
              onClick={() => handleAddFromDiscovery(item)}
              className="w-full mt-2 py-2 flex items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium rounded-lg border border-slate-200 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add to Pipeline
            </button>
          </div>
        ))}
      </div>

      {!isSearching && results.length === 0 && query && (
        <div className="text-center py-12 text-slate-400">
           No results found yet. Try a different query.
        </div>
      )}
    </div>
  );
};

export default Discovery;