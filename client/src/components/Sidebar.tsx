import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  Compass, 
  Layers, 
  Bookmark, 
  Settings, 
  Plus, 
  ChevronRight,
  Zap,
  LayoutDashboard
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import type { List } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Sidebar: React.FC = () => {
  const navItems = [
    { icon: Compass, label: 'Discover', path: '/companies' },
    { icon: Layers, label: 'Lists', path: '/lists' },
    { icon: Bookmark, label: 'Saved Searches', path: '/saved' },
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  ];

  const { data: lists } = useQuery<List[]>({
    queryKey: ['lists'],
    queryFn: async () => {
      const response = await api.get('/lists');
      return response.data;
    },
  });

  return (
    <aside className="w-64 h-full bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-gray-100 shrink-0">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <span className="font-bold text-lg tracking-tight text-gray-900">VibeSourcing</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-8">
        <nav className="px-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
                isActive 
                  ? "bg-blue-50 text-blue-700" 
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4 transition-colors",
                "group-hover:text-blue-600"
              )} />
              {item.label}
              <ChevronRight className="ml-auto w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        <div className="px-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Your Lists</h3>
            <Link to="/lists" className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
              <Plus className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-col gap-1 -mx-3">
            {lists?.map((list) => (
              <Link 
                key={list._id}
                to="/lists"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all text-left group"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-gray-300 group-hover:bg-blue-500 transition-colors" />
                <span className="truncate flex-1 font-medium">{list.name}</span>
                <span className="text-xs text-gray-400 font-normal">{list.companies.length}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
          JD
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-bold text-gray-900 truncate">John Doe</p>
          <p className="text-[10px] font-medium text-gray-500 truncate uppercase tracking-widest">Senior Associate</p>
        </div>
        <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
