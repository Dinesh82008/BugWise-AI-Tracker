
import React, { useState } from 'react';
import { Bug, BugStatus, BugPriority, BugSeverity } from '../types';

interface BugListProps {
  bugs: Bug[];
  onViewDetails: (bug: Bug) => void;
}

const BugList: React.FC<BugListProps> = ({ bugs, onViewDetails }) => {
  const [filter, setFilter] = useState<BugStatus | 'All'>('All');

  const filteredBugs = filter === 'All' ? bugs : bugs.filter(b => b.status === filter);

  const getPriorityColor = (p: BugPriority) => {
    switch (p) {
      case BugPriority.CRITICAL: return 'bg-red-100 text-red-700 border-red-200';
      case BugPriority.HIGH: return 'bg-orange-100 text-orange-700 border-orange-200';
      case BugPriority.MEDIUM: return 'bg-blue-100 text-blue-700 border-blue-200';
      case BugPriority.LOW: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (s: BugStatus) => {
    switch (s) {
      case BugStatus.OPEN: return 'text-indigo-600 bg-indigo-50';
      case BugStatus.IN_PROGRESS: return 'text-amber-600 bg-amber-50';
      case BugStatus.RESOLVED: return 'text-emerald-600 bg-emerald-50';
      case BugStatus.CLOSED: return 'text-slate-500 bg-slate-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center space-x-2">
          {['All', ...Object.values(BugStatus)].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s as any)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                filter === s 
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="text-sm text-slate-500">
          Showing <span className="font-semibold text-slate-800">{filteredBugs.length}</span> bugs
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold tracking-wider">
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Issue Title</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Assignee</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBugs.map((bug) => (
              <tr key={bug.id} className="hover:bg-slate-50/80 transition-colors group">
                <td className="px-6 py-4 font-mono text-xs text-slate-400">{bug.id}</td>
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 cursor-pointer" onClick={() => onViewDetails(bug)}>
                      {bug.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      {bug.tags.map(tag => (
                        <span key={tag} className="text-[10px] text-slate-400 font-medium bg-slate-100 px-1.5 py-0.5 rounded uppercase">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(bug.status)}`}>
                    {bug.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(bug.priority)}`}>
                    {bug.priority}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold">
                      {bug.assignee ? bug.assignee.split(' ').map(n => n[0]).join('') : '?'}
                    </div>
                    <span className="text-sm text-slate-600">{bug.assignee || 'Unassigned'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => onViewDetails(bug)}
                    className="text-slate-400 hover:text-indigo-600 p-2 transition-colors"
                  >
                    <i className="fas fa-external-link-alt"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BugList;
