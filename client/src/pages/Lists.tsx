import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Folder, 
  Trash2, 
  Download, 
  ChevronRight,
  Briefcase,
  Loader2
} from 'lucide-react';
import api from '../utils/api';
import type { List } from '../types';
import { Link } from 'react-router-dom';

const Lists: React.FC = () => {
  const [newListName, setNewListName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data: lists, isLoading } = useQuery<List[]>({
    queryKey: ['lists'],
    queryFn: async () => {
      const response = await api.get('/lists');
      return response.data;
    },
  });

  const createListMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post('/lists', { name, description: 'User created list' });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists'] });
      setNewListName('');
      setIsCreating(false);
    },
  });

  const removeCompanyMutation = useMutation({
    mutationFn: async ({ listId, companyId }: { listId: string; companyId: string }) => {
      await api.delete(`/lists/${listId}/companies/${companyId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lists'] });
    },
  });

  const exportToCSV = (list: List) => {
    const headers = ['Name', 'Website', 'Sector', 'Stage', 'Location', 'Funding', 'Thesis Score'];
    const rows = list.companies.map(c => [
      c.name,
      c.website,
      c.sector,
      c.stage,
      c.location,
      c.fundingTotal || 'N/A',
      c.thesisScore || 0
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${list.name.replace(/\s+/g, '_')}_export.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 flex flex-col gap-12 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
            <Folder className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Investment Lists</h1>
            <p className="text-sm text-slate-500 font-medium">
              You have <span className="text-slate-900 font-bold">{lists?.length || 0}</span> curated collections.
            </p>
          </div>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-95"
        >
          <Plus className="w-4 h-4" />
          New Collection
        </button>
      </div>

      {isCreating && (
        <div className="bg-white p-8 rounded-[32px] border border-blue-100 shadow-2xl shadow-blue-50/50 flex flex-col gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Create Collection</h3>
          <div className="flex gap-4">
            <input 
              type="text"
              placeholder="Collection name (e.g. Fintech Series A)..."
              className="flex-1 bg-slate-50/50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-5 text-sm transition-all font-medium"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              autoFocus
            />
            <button 
              onClick={() => createListMutation.mutate(newListName)}
              disabled={!newListName || createListMutation.isPending}
              className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 transition-all"
            >
              {createListMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm'}
            </button>
            <button 
              onClick={() => setIsCreating(false)}
              className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-4 animate-pulse">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-300">Syncing Collections...</p>
        </div>
      ) : lists && lists.length > 0 ? (
        <div className="grid grid-cols-1 gap-8">
          {lists.map((list) => (
            <div key={list._id} className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden transition-all hover:border-slate-300">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100/50">
                    <Folder className="w-6 h-6 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{list.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{list.companies.length} Assets Saved</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => exportToCSV(list)}
                    className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50/50 rounded-xl text-xs font-bold transition-all border border-transparent hover:border-blue-100"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-50">
                {list.companies.length > 0 ? (
                  list.companies.map((company) => (
                    <div key={company._id} className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/50 group transition-all">
                      <div className="flex items-center gap-5">
                        <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center shrink-0 shadow-sm group-hover:border-blue-200 transition-all">
                          {company.logo ? (
                            <img src={company.logo} alt="" className="w-6 h-6 object-contain" />
                          ) : (
                            <Briefcase className="w-5 h-5 text-slate-300" />
                          )}
                        </div>
                        <div>
                          <Link 
                            to={`/companies/${company._id}`}
                            className="text-sm font-bold text-slate-900 hover:text-blue-600 flex items-center gap-2"
                          >
                            {company.name}
                            <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400 transition-colors" />
                          </Link>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{company.sector} • {company.stage}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-8">
                        {company.thesisScore && (
                          <div className="flex flex-col items-end">
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Score</span>
                            <span className={`text-sm font-black ${company.thesisScore > 80 ? 'text-green-600' : 'text-blue-600'}`}>
                              {company.thesisScore}%
                            </span>
                          </div>
                        )}
                        <button 
                          onClick={() => removeCompanyMutation.mutate({ listId: list._id, companyId: company._id })}
                          className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-8 py-12 text-center">
                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest opacity-50 italic">This collection is empty.</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-8 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-[40px] flex items-center justify-center">
            <Folder className="w-10 h-10 text-slate-200" />
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-slate-900 tracking-tight">Zero Collections</p>
            <p className="text-sm text-slate-400 font-bold max-w-xs mt-2 uppercase tracking-wide leading-relaxed">
              Create your first list to organize high-conviction targets.
            </p>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="text-xs font-black text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-2xl uppercase tracking-[0.2em] transition-all"
          >
            Init first list
          </button>
        </div>
      )}
    </div>
  );
};

export default Lists;
