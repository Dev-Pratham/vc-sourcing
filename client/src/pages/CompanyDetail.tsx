import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  ExternalLink, 
  MapPin, 
  TrendingUp, 
  Zap, 
  Share2, 
  MoreVertical,
  Star,
  Plus,
  Loader2,
  CheckCircle2,
  Globe,
  Database
} from 'lucide-react';
import api from '../utils/api';
import type { Company, List } from '../types';

const CompanyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [memo, setMemo] = React.useState('');

  const { data: company, isLoading, error } = useQuery<Company>({
    queryKey: ['company', id],
    queryFn: async () => {
      const response = await api.get(`/companies/${id}`);
      setMemo(response.data.notes || '');
      return response.data;
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async (notes: string) => {
      const response = await api.patch(`/companies/${id}`, { notes });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company', id] });
      alert('Memo saved successfully!');
    },
  });

  const enrichMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/companies/${id}/enrich`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company', id] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });

  if (isLoading) return (
    <div className="p-8 max-w-6xl mx-auto flex flex-col gap-12 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="w-24 h-6 bg-slate-100 rounded-lg" />
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl" />
          <div className="w-10 h-10 bg-slate-100 rounded-xl" />
          <div className="w-32 h-10 bg-slate-100 rounded-xl" />
        </div>
      </div>
      <div className="flex gap-8">
        <div className="flex-1 flex flex-col gap-8">
          <div className="flex gap-6">
            <div className="w-32 h-32 bg-slate-100 rounded-[32px]" />
            <div className="flex-1 py-4 flex flex-col gap-4">
              <div className="w-64 h-8 bg-slate-100 rounded-lg" />
              <div className="w-96 h-4 bg-slate-50 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="h-64 bg-slate-50 rounded-3xl" />
            <div className="h-64 bg-slate-50 rounded-3xl" />
          </div>
        </div>
        <div className="w-80 h-96 bg-slate-50 rounded-3xl shrink-0" />
      </div>
    </div>
  );

  if (error || !company) return (
    <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-slate-500 gap-4">
      <div className="w-20 h-20 bg-slate-50 rounded-[40px] flex items-center justify-center">
        <Database className="w-10 h-10 text-slate-200" />
      </div>
      <div className="text-center">
        <p className="text-lg font-bold text-slate-900">Profile Not Found</p>
        <p className="text-sm text-slate-400 font-medium mt-1">We couldn't locate this company record.</p>
      </div>
      <button onClick={() => navigate('/companies')} className="text-sm font-bold text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-xl transition-all">
        Back to Directory
      </button>
    </div>
  );

  return (
    <div className="p-8 flex flex-col gap-12 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-all group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Directory
        </button>
        <div className="flex items-center gap-3">
          <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
            <Share2 className="w-4.5 h-4.5" />
          </button>
          <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
            <MoreVertical className="w-4.5 h-4.5" />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-2"></div>
          <button 
            onClick={() => enrichMutation.mutate()}
            disabled={enrichMutation.isPending}
            className="flex items-center gap-2.5 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all disabled:opacity-70 shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-95"
          >
            {enrichMutation.isPending ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin" />
            ) : (
              <Zap className="w-4.5 h-4.5 fill-current" />
            )}
            {enrichMutation.isPending ? 'Analyzing...' : 'Enrich Insight'}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12 items-start">
        <div className="flex-1 flex flex-col gap-12">
          <section className="flex items-start gap-8">
            <div className="w-32 h-32 bg-white rounded-[40px] flex items-center justify-center shrink-0 border border-slate-100 shadow-xl shadow-slate-100/50 p-6">
              {company.logo ? (
                <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
              ) : (
                <Globe className="w-12 h-12 text-slate-200" />
              )}
            </div>
            <div className="flex-1 flex flex-col gap-4 pt-4">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">{company.name}</h1>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100/50 uppercase tracking-widest">
                    {company.sector}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100/50 uppercase tracking-widest">
                    {company.stage}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-8 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex-wrap">
                <a 
                  href={company.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-blue-600 transition-all group"
                >
                  <Globe className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                  {company.website.replace(/^https?:\/\//, '')}
                  <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
                </a>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-300" />
                  {company.location}
                </div>
                {company.fundingTotal && (
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-slate-300" />
                    {company.fundingTotal} Total
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-6 h-full transition-all hover:border-blue-200">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                  Core Thesis
                </h3>
              </div>
              <div className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed font-medium">
                  {company.description}
                </p>
                {company.summary && (
                  <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100/50 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                    <p className="text-sm text-blue-900 italic font-medium leading-relaxed">
                      “{company.summary}”
                    </p>
                  </div>
                )}
              </div>
              {company.whatTheyDo && company.whatTheyDo.length > 0 && (
                <ul className="flex flex-col gap-3 mt-2">
                  {company.whatTheyDo.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-8">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <Zap className="w-4.5 h-4.5 fill-current" />
                  </div>
                  Market Signals
                </h3>
                <div className="flex flex-col gap-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                  {company.signals.map((signal, idx) => (
                    <div key={idx} className="flex gap-4 relative">
                      <div className="w-[23px] h-[23px] rounded-full bg-white border-4 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.05)] flex items-center justify-center shrink-0 z-10 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{signal.type}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {new Date(signal.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-tight">
                          {signal.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        <aside className="w-full md:w-80 flex flex-col gap-8 shrink-0">
          {company.thesisScore && (
            <section className="bg-slate-900 p-8 rounded-[32px] shadow-2xl shadow-blue-900/20 flex flex-col items-center gap-6 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/20 blur-3xl rounded-full" />
              <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-indigo-600/20 blur-3xl rounded-full" />
              
              <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] relative z-10">Match Fidelity</h3>
              <div className="relative z-10 flex flex-col items-center">
                <div className="text-6xl font-black text-white tracking-tighter">
                  {company.thesisScore}<span className="text-blue-500 text-3xl">%</span>
                </div>
                <div className="mt-4 px-4 py-1.5 bg-white/10 rounded-full border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest">
                  High Conviction
                </div>
              </div>
            </section>
          )}

          <section className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Workflow Actions</h3>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                   api.patch(`/companies/${company._id}`, { isSaved: !company.isSaved })
                     .then(() => queryClient.invalidateQueries({ queryKey: ['company', id] }));
                }}
                className={`flex items-center gap-3 w-full px-5 py-3.5 rounded-2xl border text-[11px] font-black uppercase tracking-widest transition-all ${
                  company.isSaved 
                    ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm' 
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Star className={`w-4 h-4 transition-colors ${company.isSaved ? 'fill-current' : ''}`} />
                {company.isSaved ? 'Shortlisted' : 'Shortlist'}
              </button>
              
              <div className="relative group">
                <select 
                  onChange={(e) => {
                    if (e.target.value) {
                      api.post(`/lists/${e.target.value}/companies/${company._id}`)
                        .then(() => {
                          alert('Added to list!');
                          queryClient.invalidateQueries({ queryKey: ['lists'] });
                        });
                    }
                  }}
                  className="appearance-none flex items-center gap-3 w-full px-5 py-3.5 rounded-2xl border border-slate-200 text-[11px] font-black uppercase tracking-widest text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer bg-white"
                >
                  <option value="">Move to List</option>
                  {queryClient.getQueryData<List[]>(['lists'])?.map(list => (
                    <option key={list._id} value={list._id}>{list.name}</option>
                  ))}
                </select>
                <Plus className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-hover:text-slate-900 transition-colors" />
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Internal Memo</h3>
            <textarea 
              placeholder="Add your internal notes here..."
              className="w-full min-h-[140px] bg-slate-50/50 border-slate-100 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl p-4 text-sm transition-all resize-none font-medium placeholder:text-slate-400"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
            <button 
              onClick={() => updateNotesMutation.mutate(memo)}
              disabled={updateNotesMutation.isPending}
              className="text-[10px] font-black text-blue-600 hover:text-blue-700 self-end uppercase tracking-widest bg-blue-50 px-4 py-2 rounded-lg transition-all disabled:opacity-50"
            >
              {updateNotesMutation.isPending ? 'Saving...' : 'Save Memo'}
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CompanyDetail;
