import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  Users,
  Zap,
  ArrowUpRight,
  BarChart3,
  Globe,
  LayoutDashboard,
} from "lucide-react";
import api from "../utils/api";
import type { Company } from "../types";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
  const { data } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      const response = await api.get("/companies", { params: { limit: 1000 } }); // Get more for export
      return response.data;
    },
  });

  const handleExport = () => {
    if (!data?.companies || data.companies.length === 0) {
      alert("No data available to export");
      return;
    }

    // Define CSV headers
    const headers = ["Name", "Website", "Sector", "Stage", "Location", "Funding Total", "Thesis Score", "Description"];
    
    // Map data to rows
    const rows = data.companies.map((company: Company) => [
      `"${company.name}"`,
      `"${company.website}"`,
      `"${company.sector}"`,
      `"${company.stage}"`,
      `"${company.location}"`,
      `"${company.fundingTotal || ''}"`,
      `"${company.thesisScore || 0}"`,
      `"${company.description.replace(/"/g, '""')}"` // Escape quotes in description
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((row: string[]) => row.join(","))
    ].join("\n");

    // Create a blob and trigger download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `vc_sourcing_data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  //this is dummy stats
  const stats = [
    {
      label: "Total Scoped",
      value: "1,240",
      change: "+12%",
      icon: Globe,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "High Conviction",
      value: "84",
      change: "+5%",
      icon: Zap,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "New Signals",
      value: "312",
      change: "+24%",
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Active Teams",
      value: "18",
      change: "0%",
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="p-8 flex flex-col gap-12 max-w-400 mx-auto animate-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-xl shadow-slate-200">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Intelligence Brief
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">
            Welcome back, <span className="text-slate-900">John</span>. Here's
            your market pulse.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            Generate Report
          </button>
          <button 
            onClick={handleExport}
            className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
          >
            Export Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col gap-4 group hover:border-blue-200 transition-all"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}
              >
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-slate-50 rounded-lg text-[10px] font-black text-slate-400">
                {stat.change}
                <ArrowUpRight className="w-3 h-3" />
              </div>
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                {stat.label}
              </p>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter mt-1">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest">
              Recent Activity
            </h3>
            <Link
              to="/companies"
              className="text-xs font-black text-blue-600 hover:underline uppercase tracking-widest"
            >
              View All Prospects
            </Link>
          </div>
          <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-50">
              {data?.companies?.slice(0, 5).map((company: Company) => (
                <div
                  key={company._id}
                  className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shrink-0 shadow-sm group-hover:border-blue-200 transition-all">
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt=""
                          className="w-6 h-6 object-contain"
                        />
                      ) : (
                        <BarChart3 className="w-6 h-6 text-slate-200" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 tracking-tight group-hover:text-blue-600">
                        {company.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {company.sector} • {company.stage}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                        Signal
                      </span>
                      <span className="text-xs font-bold text-slate-600">
                        {company.signals[0]?.type || "N/A"}
                      </span>
                    </div>
                    <Link
                      to={`/companies/${company._id}`}
                      className="p-3 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest">
            Pipeline Health
          </h3>
          <div className="bg-slate-900 p-8 rounded-[40px] shadow-2xl shadow-blue-900/20 flex flex-col gap-8 relative overflow-hidden h-full">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex flex-col gap-2">
              <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">
                Weekly Yield
              </span>
              <h2 className="text-5xl font-black text-white tracking-tighter">
                84.2<span className="text-blue-500 text-2xl">%</span>
              </h2>
            </div>

            <div className="flex-1 flex flex-col gap-4 relative z-10">
              {[
                { label: "SaaS", value: 65, color: "bg-blue-500" },
                { label: "Fintech", value: 42, color: "bg-indigo-500" },
                { label: "AI/ML", value: 88, color: "bg-amber-500" },
                { label: "Health", value: 31, color: "bg-purple-500" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="text-white">{item.value}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.2em] transition-all relative z-10">
              Refresh Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
