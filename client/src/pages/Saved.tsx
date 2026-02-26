import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Bookmark, 
  Trash2, 
  Play, 
  Search,
  Calendar,
  ArrowRight
} from 'lucide-react';
import api from '../utils/api';
import type { SavedSearch } from '../types';
import { useNavigate } from 'react-router-dom';

const Saved: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: searches, isLoading } = useQuery<SavedSearch[]>({
    queryKey: ['saved-searches'],
    queryFn: async () => {
      const response = await api.get('/saved-searches');
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/saved-searches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-searches'] });
    },
  });

  const runSearch = (search: SavedSearch) => {
    const params = new URLSearchParams();
    if (search.filters.sector) params.set('sector', search.filters.sector);
    if (search.filters.stage) params.set('stage', search.filters.stage);
    if (search.filters.search) params.set('search', search.filters.search);
    
    navigate(`/companies?${params.toString()}`);
  };

  return (
    <div className="p-8 flex flex-col gap-12 max-w-6xl mx-auto">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
          <Bookmark className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Saved Searches</h1>
          <p className="text-sm text-slate-500 font-medium">
            Monitor market segments with <span className="text-slate-900 font-bold">{searches?.length || 0}</span> persistent queries.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-400 gap-4 animate-pulse">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-300">Retrieving Queries...</p>
        </div>
      ) : searches && searches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {searches.map((search) => (
            <div key={search._id} className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-8 group hover:border-blue-200 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100/50">
                    <Bookmark className="w-6 h-6 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{search.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Created {new Date(search.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteMutation.mutate(search._id)}
                  className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {Object.entries(search.filters).map(([key, value]) => value && (
                  <div key={key} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg border border-slate-100 text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">{key}:</span>
                    {value}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  <Play className="w-3.5 h-3.5" />
                  Last Run: Just now
                </div>
                <button 
                  onClick={() => runSearch(search)}
                  className="flex items-center gap-3 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200/50 hover:scale-[1.02] active:scale-95"
                >
                  Run Query
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-8 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-[40px] flex items-center justify-center">
            <Search className="w-10 h-10 text-slate-200" />
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-slate-900 tracking-tight">Zero Saved Queries</p>
            <p className="text-sm text-slate-400 font-bold max-w-xs mt-2 uppercase tracking-wide leading-relaxed">
              Persist your complex filters on the Discover page for instant market monitoring.
            </p>
          </div>
          <button 
            onClick={() => navigate('/companies')}
            className="text-xs font-black text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-2xl uppercase tracking-[0.2em] transition-all"
          >
            Go to Discover
          </button>
        </div>
      )}
    </div>
  );
};

export default Saved;
