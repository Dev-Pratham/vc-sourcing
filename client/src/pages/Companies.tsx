import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Briefcase,
  Bookmark,
  Compass,
  TrendingUp,
} from "lucide-react";
import api from "../utils/api";
import type { Company, List } from "../types";
import CompanyTable from "../components/CompanyTable";

const TableSkeleton: React.FC = () => (
  <div className="divide-y divide-gray-100 animate-pulse bg-white">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-6 py-6">
        <div className="w-4 h-4 bg-gray-100 rounded" />
        <div className="w-10 h-10 bg-gray-100 rounded-lg shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="w-32 h-4 bg-gray-100 rounded" />
          <div className="w-48 h-3 bg-gray-50 rounded" />
        </div>
        <div className="w-24 h-6 bg-gray-50 rounded-full" />
        <div className="w-24 h-4 bg-gray-50 rounded" />
        <div className="w-16 h-8 bg-gray-50 rounded-lg" />
      </div>
    ))}
  </div>
);

const Companies: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [page, setPage] = useState(1);
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [targetCompanyIds, setTargetCompanyIds] = useState<string[]>([]);
  const [selectedListId, setSelectedListId] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    website: "",
    sector: "",
    stage: "",
    location: "",
    description: "",
  });

  const queryClient = useQueryClient();

  const { data: lists } = useQuery<List[]>({
    queryKey: ["lists"],
    queryFn: async () => {
      const response = await api.get("/lists");
      return response.data;
    },
  });

  // Sync searchTerm with URL if URL changes externally (e.g. back button)
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["companies", page, sector, stage, searchTerm, sortBy, sortOrder],
    queryFn: async () => {
      const response = await api.get("/companies", {
        params: {
          page,
          sector: sector || undefined,
          stage: stage || undefined,
          search: searchTerm || undefined,
          sort: sortBy,
          order: sortOrder,
        },
      });
      return response.data;
    },
  });

  const createCompanyMutation = useMutation({
    mutationFn: async (newCompany: Partial<Company>) => {
      const response = await api.post("/companies", newCompany);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      setIsModalOpen(false);
      setFormData({
        name: "",
        website: "",
        sector: "",
        stage: "",
        location: "",
        description: "",
      });
    },
    onError: (err: any) => {
      alert(
        `Failed to add prospect: ${err.response?.data?.message || err.message}`,
      );
    },
  });

  const addToListMutation = useMutation({
    mutationFn: async ({
      listId,
      companyIds,
    }: {
      listId: string;
      companyIds: string[];
    }) => {
      for (const companyId of companyIds) {
        await api.post(`/lists/${listId}/companies/${companyId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lists"] });
      setIsListModalOpen(false);
      setTargetCompanyIds([]);
      setSelectedListId("");
      setSelectedIds([]);
    },
    onError: (err: any) => {
      alert(
        `Failed to add to list: ${err.response?.data?.message || err.message}`,
      );
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await api.post("/companies/bulk-delete", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      setSelectedIds([]);
      alert("Selected prospects deleted successfully!");
    },
    onError: (err: any) => {
      alert(
        `Failed to delete prospects: ${err.response?.data?.message || err.message}`,
      );
    },
  });

  const handleBulkDelete = (ids: string[]) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${ids.length} selected prospects? This action cannot be undone.`,
      )
    ) {
      bulkDeleteMutation.mutate(ids);
    }
  };

  const handleAddToList = (companyId: string) => {
    if (!lists || lists.length === 0) {
      alert("Please create a list first in the Lists page.");
      return;
    }
    setTargetCompanyIds([companyId]);
    setIsListModalOpen(true);
  };

  const handleBulkAddToList = (ids: string[]) => {
    if (!lists || lists.length === 0) {
      alert("Please create a list first in the Lists page.");
      return;
    }
    setTargetCompanyIds(ids);
    setIsListModalOpen(true);
  };

  const handleListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListId) return;
    addToListMutation.mutate({
      listId: selectedListId,
      companyIds: targetCompanyIds,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCompanyMutation.mutate({
      ...formData,
      signals: [],
      notes: "",
    });
  };

  const toggleSaveMutation = useMutation({
    mutationFn: async ({ id, isSaved }: { id: string; isSaved: boolean }) => {
      const response = await api.patch(`/companies/${id}`, {
        isSaved: !isSaved,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
    },
  });

  if (error)
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 gap-4">
        <Database className="w-12 h-12 text-gray-200" />
        <p className="text-sm font-medium">Failed to load companies</p>
      </div>
    );

  return (
    <div className="p-8 flex flex-col gap-6">
      {/* Add to List Modal */}
      {isListModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[32px] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Add to Collection</h2>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    {targetCompanyIds.length} {targetCompanyIds.length === 1 ? 'Prospect' : 'Prospects'} selected
                  </p>
                </div>
                <button 
                  onClick={() => setIsListModalOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
              </div>

              <form onSubmit={handleListSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Collection</label>
                  <select
                    required
                    className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                    value={selectedListId}
                    onChange={(e) => setSelectedListId(e.target.value)}
                  >
                    <option value="">Choose a list...</option>
                    {lists?.map(list => (
                      <option key={list._id} value={list._id}>{list.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 mt-2">
                  <button 
                    type="submit"
                    disabled={!selectedListId || addToListMutation.isPending}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {addToListMutation.isPending ? (
                      <>
                        <Plus className="w-4 h-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Confirm'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Prospect Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-[32px] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    Add New Prospect
                  </h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Manual Sourcing Entry
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                      Company Name
                    </label>
                    <input
                      required
                      type="text"
                      className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                      placeholder="e.g. Acme Corp"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                      Website
                    </label>
                    <input
                      required
                      type="url"
                      className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                      placeholder="https://..."
                      value={formData.website}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                      Sector
                    </label>
                    <select
                      required
                      className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                      value={formData.sector}
                      onChange={(e) =>
                        setFormData({ ...formData, sector: e.target.value })
                      }
                    >
                      <option value="">Select Sector</option>
                      <option value="SaaS">SaaS</option>
                      <option value="Energy">Energy</option>
                      <option value="HealthTech">HealthTech</option>
                      <option value="Cybersecurity">Cybersecurity</option>
                      <option value="RetailTech">RetailTech</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                      Stage
                    </label>
                    <select
                      required
                      className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                      value={formData.stage}
                      onChange={(e) =>
                        setFormData({ ...formData, stage: e.target.value })
                      }
                    >
                      <option value="">Select Stage</option>
                      <option value="Seed">Seed</option>
                      <option value="Series A">Series A</option>
                      <option value="Series B">Series B</option>
                      <option value="Late Stage">Late Stage</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    Location
                  </label>
                  <input
                    required
                    type="text"
                    className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium"
                    placeholder="e.g. San Francisco, CA"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    Description
                  </label>
                  <textarea
                    required
                    className="bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl py-3 px-4 text-sm transition-all font-medium min-h-[100px] resize-none"
                    placeholder="What does this company do?"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createCompanyMutation.isPending}
                    className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                  >
                    {createCompanyMutation.isPending ? (
                      <>
                        <Plus className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Prospect"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white border border-gray-100 rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Discover Companies
              </h1>
              <p className="text-sm text-gray-500 font-medium">
                Sourcing signals across{" "}
                <span className="text-gray-900 font-bold">1,240</span>{" "}
                high-growth prospects.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Add Prospect
          </button>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-all w-4 h-4" />
            <input
              type="text"
              placeholder="Search companies..."
              className="bg-slate-50/50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-xl py-2.5 pl-11 pr-4 text-sm w-72 transition-all placeholder:text-slate-400 font-medium"
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value;
                setSearchTerm(value);
                setPage(1);
                // Update URL params
                if (value) {
                  setSearchParams(
                    { ...Object.fromEntries(searchParams), search: value },
                    { replace: true },
                  );
                } else {
                  const newParams = Object.fromEntries(searchParams);
                  delete newParams.search;
                  setSearchParams(newParams, { replace: true });
                }
              }}
            />
          </div>
          <div className="w-px h-8 bg-slate-100 mx-1"></div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50/50 rounded-lg border border-slate-100">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                className="text-xs font-bold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer pr-8 uppercase tracking-wider"
                value={sector}
                onChange={(e) => {
                  setSector(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Sectors</option>
                <option value="SaaS">SaaS</option>
                <option value="Energy">Energy</option>
                <option value="HealthTech">HealthTech</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="RetailTech">RetailTech</option>
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50/50 rounded-lg border border-slate-100">
              <select
                className="text-xs font-bold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer pr-8 uppercase tracking-wider"
                value={stage}
                onChange={(e) => {
                  setStage(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Stages</option>
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B">Series B</option>
                <option value="Late Stage">Late Stage</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50/50 rounded-lg border border-slate-100">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              className="text-xs font-bold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer pr-8 uppercase tracking-wider"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="createdAt">Date Added</option>
              <option value="name">Company Name</option>
              <option value="thesisScore">Thesis Match</option>
            </select>
          </div>
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all border border-transparent hover:border-blue-100"
            title={sortOrder === "asc" ? "Ascending" : "Descending"}
          >
            <TrendingUp
              className={`w-4 h-4 transition-transform ${sortOrder === "desc" ? "rotate-180" : ""}`}
            />
          </button>
          <div className="w-px h-6 bg-slate-200"></div>
          <button
            onClick={() => {
              const name = prompt("Enter a name for this search:");
              if (name) {
                api
                  .post("/saved-searches", {
                    name,
                    filters: { sector, stage, search: searchTerm },
                  })
                  .then(() =>
                    queryClient.invalidateQueries({
                      queryKey: ["saved-searches"],
                    }),
                  );
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-blue-600 hover:bg-blue-50/80 rounded-xl transition-all font-bold text-xs uppercase tracking-widest border border-transparent hover:border-blue-100"
          >
            <Bookmark className="w-4 h-4" />
            Save Search
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        {isLoading ? (
          <TableSkeleton />
        ) : data?.companies.length > 0 ? (
          <>
            <div className="flex-1">
              <CompanyTable
                companies={data.companies}
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                onAddToList={handleAddToList}
                onBulkAddToList={handleBulkAddToList}
                onBulkDelete={handleBulkDelete}
                onOpenActions={(c) => alert(`Actions for ${c.name}`)}
                onToggleSave={(id) => {
                  const company = data.companies.find(
                    (c: Company) => c._id === id,
                  );
                  if (company)
                    toggleSaveMutation.mutate({ id, isSaved: company.isSaved });
                }}
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between shrink-0">
              <span className="text-sm text-gray-500 font-medium font-sans">
                Showing{" "}
                <span className="text-gray-900">
                  {(page - 1) * data.pagination.limit + 1}
                </span>{" "}
                to{" "}
                <span className="text-gray-900">
                  {Math.min(
                    page * data.pagination.limit,
                    data.pagination.total,
                  )}
                </span>{" "}
                of{" "}
                <span className="text-gray-900">{data.pagination.total}</span>{" "}
                companies
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(data.pagination.pages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                        page === i + 1
                          ? "bg-blue-600 text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  disabled={page === data.pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-gray-400 gap-4">
            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-gray-200" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-900">
                No companies found
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try adjusting your search or filters.
              </p>
            </div>
            <button
              onClick={() => {
                setSearchTerm("");
                setSector("");
                setStage("");
                setPage(1);
              }}
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Companies;
