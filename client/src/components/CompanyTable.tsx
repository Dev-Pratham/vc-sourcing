import React from 'react';
import type { Company } from '../types';
import { 
  MoreVertical, 
  ExternalLink, 
  MapPin, 
  TrendingUp, 
  Briefcase,
  Star,
  Plus,
  Trash2,
  FolderPlus,
  Download
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface CompanyTableProps {
  companies: Company[];
  onToggleSave: (id: string) => void;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onAddToList: (companyId: string) => void;
  onBulkAddToList: (ids: string[]) => void;
  onBulkDelete?: (ids: string[]) => void;
  onOpenActions: (company: Company) => void;
}

const CompanyTable: React.FC<CompanyTableProps> = ({ 
  companies, 
  onToggleSave, 
  selectedIds, 
  onSelectionChange,
  onAddToList,
  onBulkAddToList,
  onBulkDelete,
  onOpenActions
}) => {
  const isAllSelected = companies.length > 0 && selectedIds.length === companies.length;
  const isSomeSelected = selectedIds.length > 0 && selectedIds.length < companies.length;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange(companies.map(c => c._id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectItem = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(i => i !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <div className="relative flex flex-col h-full">
      <div className="overflow-x-auto flex-1">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-y border-slate-200">
              <th className="w-16 px-6 py-4 text-center font-bold text-[10px] text-slate-400 uppercase tracking-widest">
                <input 
                  type="checkbox" 
                  checked={isAllSelected}
                  ref={el => { if (el) el.indeterminate = isSomeSelected; }}
                  onChange={handleSelectAll}
                  className="rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer" 
                />
              </th>
              <th className="px-6 py-4 text-left font-bold text-[10px] text-slate-400 uppercase tracking-widest">Company</th>
              <th className="px-6 py-4 text-left font-bold text-[10px] text-slate-400 uppercase tracking-widest">Sector & Stage</th>
              <th className="px-6 py-4 text-left font-bold text-[10px] text-slate-400 uppercase tracking-widest">Signals</th>
              <th className="px-6 py-4 text-left font-bold text-[10px] text-slate-400 uppercase tracking-widest">Location</th>
              <th className="px-6 py-4 text-center font-bold text-[10px] text-slate-400 uppercase tracking-widest">Thesis Match</th>
              <th className="px-6 py-4 text-center font-bold text-[10px] text-slate-400 uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {companies.map((company) => (
              <tr 
                key={company._id} 
                className={`hover:bg-slate-50/80 cursor-pointer transition-all duration-200 group ${
                  selectedIds.includes(company._id) ? 'bg-blue-50/30' : ''
                }`}
                onClick={() => handleSelectItem(company._id)}
              >
                <td className="px-6 py-5 whitespace-nowrap text-center" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox" 
                    checked={selectedIds.includes(company._id)}
                    onChange={() => handleSelectItem(company._id)}
                    className="rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer" 
                  />
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shrink-0 border border-slate-200 shadow-sm group-hover:border-blue-300 group-hover:shadow-blue-50/50 transition-all duration-300">
                      {company.logo ? (
                        <img src={company.logo} alt={company.name} className="w-6 h-6 object-contain" />
                      ) : (
                        <Briefcase className="w-5 h-5 text-slate-300" />
                      )}
                    </div>
                    <div>
                      <Link 
                        to={`/companies/${company._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2"
                      >
                        {company.name}
                        <ExternalLink className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-0.5" />
                      </Link>
                      <p className="text-[11px] font-medium text-slate-400 mt-0.5 flex items-center gap-1.5">
                        {company.website.replace(/^https?:\/\//, '')}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex flex-col gap-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-blue-50/50 text-blue-600 border border-blue-100/50 w-fit uppercase tracking-widest">
                      {company.sector}
                    </span>
                    <span className="flex items-center gap-2 text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                      <TrendingUp className="w-3.5 h-3.5 text-slate-300" />
                      {company.stage}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-wrap gap-2">
                    {company.signals.slice(0, 2).map((signal, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center gap-2 px-2.5 py-1 bg-amber-50/50 text-amber-700 rounded-lg border border-amber-100/50 text-[10px] font-bold uppercase tracking-widest"
                      >
                        <div className="w-1 h-1 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                        {signal.type}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5 text-slate-300" />
                    {company.location}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-center">
                  {company.thesisScore ? (
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                        company.thesisScore > 80 
                          ? 'bg-green-50/50 text-green-700 border-green-100' 
                          : 'bg-blue-50/50 text-blue-700 border-blue-100'
                      }`}>
                        {company.thesisScore}%
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest italic opacity-50">Not Scored</div>
                  )}
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-center" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      onClick={(e) => { e.preventDefault(); onToggleSave(company._id); }}
                      className={`p-2.5 rounded-xl transition-all duration-200 ${
                        company.isSaved 
                          ? 'text-amber-500 bg-amber-50 border border-amber-100 shadow-sm' 
                          : 'text-slate-300 hover:text-slate-500 hover:bg-slate-100 border border-transparent'
                      }`}
                      title={company.isSaved ? "Unsave" : "Save"}
                    >
                      <Star className={`w-4 h-4 ${company.isSaved ? 'fill-current' : ''}`} />
                    </button>
                    <button 
                      onClick={() => onAddToList(company._id)}
                      className="p-2.5 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                      title="Add to Collection"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onOpenActions(company)}
                      className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                      title="More Options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-[32px] shadow-2xl flex items-center gap-8 animate-in slide-in-from-bottom-4 duration-300 z-50 border border-white/10">
          <div className="flex items-center gap-3 border-r border-white/10 pr-8">
            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black">
              {selectedIds.length}
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-slate-400">Selected</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onBulkAddToList(selectedIds)}
              className="flex items-center gap-2 hover:text-blue-400 transition-colors text-xs font-black uppercase tracking-widest group"
            >
              <FolderPlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
              Add to List
            </button>
            <div className="w-px h-4 bg-white/10" />
            <button className="flex items-center gap-2 hover:text-blue-400 transition-colors text-xs font-black uppercase tracking-widest group">
              <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
              Export
            </button>
            {onBulkDelete && (
              <>
                <div className="w-px h-4 bg-white/10" />
                <button 
                  onClick={() => onBulkDelete(selectedIds)}
                  className="flex items-center gap-2 hover:text-red-400 transition-colors text-xs font-black uppercase tracking-widest group"
                >
                  <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Delete
                </button>
              </>
            )}
          </div>
          
          <button 
            onClick={() => onSelectionChange([])}
            className="ml-4 p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4 rotate-45" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CompanyTable;
