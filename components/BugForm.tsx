
import React, { useState } from 'react';
import { Bug, BugStatus, BugPriority, BugSeverity, Project, User } from '../types';
import { checkDuplicatesAndAnalyze } from '../services/geminiService';

interface BugFormProps {
  existingBugs: Bug[];
  projects: Project[];
  currentUser: User;
  onSubmit: (bug: Bug) => void;
}

const BugForm: React.FC<BugFormProps> = ({ existingBugs, projects, currentUser, onSubmit }) => {
  const [formData, setFormData] = useState<Partial<Bug>>({
    projectId: projects[0]?.id || '',
    title: '',
    description: '',
    priority: BugPriority.MEDIUM,
    severity: BugSeverity.MINOR,
    tags: []
  });

  const [aiAnalysis, setAiAnalysis] = useState<{
    likelyDuplicates: string[];
    suggestedResolution: string;
    reasoning: string;
  } | null>(null);

  const [isChecking, setIsChecking] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const handleAiCheck = async () => {
    if (!formData.title || !formData.description) return;
    setIsChecking(true);
    const result = await checkDuplicatesAndAnalyze(formData, existingBugs);
    setAiAnalysis(result);
    setIsChecking(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectId) return;
    const newBug: Bug = {
      ...(formData as Bug),
      id: `BUG-${Math.floor(1000 + Math.random() * 9000)}`,
      status: BugStatus.OPEN,
      reporter: currentUser.name,
      assignee: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: []
    };
    onSubmit(newBug);
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags?.includes(tagInput.trim())) {
        setFormData({ ...formData, tags: [...(formData.tags || []), tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-xl font-bold text-slate-800">Report a New Issue</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Target Project</label>
              <select 
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.projectId}
                onChange={e => setFormData({ ...formData, projectId: e.target.value })}
              >
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Issue Title</label>
              <input 
                required
                type="text" 
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="Brief summary of the problem..." 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Detailed Description</label>
              <textarea 
                required
                rows={6}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="What happened? Steps to reproduce..." 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Priority</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none"
                  value={formData.priority}
                  onChange={e => setFormData({ ...formData, priority: e.target.value as BugPriority })}
                >
                  {Object.values(BugPriority).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Severity</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none"
                  value={formData.severity}
                  onChange={e => setFormData({ ...formData, severity: e.target.value as BugSeverity })}
                >
                  {Object.values(BugSeverity).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Tags (Press Enter to add)</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags?.map(t => (
                  <span key={t} className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded text-xs font-bold flex items-center">
                    {t}
                    <button type="button" onClick={() => setFormData({...formData, tags: formData.tags?.filter(tag => tag !== t)})} className="ml-2 hover:text-indigo-800">&times;</button>
                  </span>
                ))}
              </div>
              <input 
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="e.g. backend, urgent"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center space-x-4">
            <button 
              type="submit"
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex-1"
            >
              Report Bug
            </button>
            <button 
              type="button"
              onClick={handleAiCheck}
              disabled={isChecking || !formData.title || !formData.description}
              className={`px-6 py-3 border border-indigo-200 rounded-xl font-bold flex items-center space-x-2 transition-all ${isChecking ? 'bg-indigo-50 text-indigo-400' : 'text-indigo-600 hover:bg-indigo-50'}`}
            >
              <i className={`fas ${isChecking ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`}></i>
              <span>AI Analysis</span>
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-2xl shadow-xl text-white">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center">
              <i className="fas fa-robot text-xl"></i>
            </div>
            <h3 className="font-bold text-lg">AI Assistant</h3>
          </div>
          <p className="text-indigo-100 text-sm leading-relaxed mb-6">
            Reporting as <span className="font-bold text-white">{currentUser.name}</span>. Run AI Analysis to check for existing duplicates across all projects.
          </p>
          
          {aiAnalysis ? (
            <div className="space-y-4">
              {aiAnalysis.likelyDuplicates.length > 0 ? (
                <div className="bg-white/10 p-4 rounded-xl">
                  <p className="text-xs font-bold uppercase text-indigo-200 mb-2">Potential Duplicates</p>
                  <ul className="space-y-1">
                    {aiAnalysis.likelyDuplicates.map(id => (
                      <li key={id} className="text-sm flex items-center space-x-2">
                        <i className="fas fa-link text-[10px]"></i>
                        <span>{id}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="bg-emerald-400/20 p-4 rounded-xl flex items-center space-x-3">
                  <i className="fas fa-check-circle text-emerald-300"></i>
                  <span className="text-sm font-medium">No likely duplicates found!</span>
                </div>
              )}

              <div className="bg-white/10 p-4 rounded-xl">
                <p className="text-xs font-bold uppercase text-indigo-200 mb-2">Suggested Approach</p>
                <p className="text-sm leading-snug">{aiAnalysis.suggestedResolution}</p>
              </div>
            </div>
          ) : (
            <div className="border border-white/20 border-dashed rounded-xl p-8 text-center">
              <i className="fas fa-search text-white/30 text-3xl mb-3"></i>
              <p className="text-sm text-indigo-200">Waiting for analysis...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BugForm;
