
import React, { useState } from 'react';
import { Project, Bug, BugStatus, User } from '../types';

interface ProjectListProps {
  projects: Project[];
  bugs: Bug[];
  users: User[];
  onViewProject: (project: Project) => void;
  currentUser: User;
  onAddProject: (project: Project) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, bugs, users, onViewProject, currentUser, onAddProject }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', lead: currentUser.name });
  const isAdmin = currentUser.role === 'Administrator';

  const getProjectStats = (projectId: string) => {
    const projectBugs = bugs.filter(b => b.projectId === projectId);
    const resolved = projectBugs.filter(b => b.status === BugStatus.RESOLVED || b.status === BugStatus.CLOSED).length;
    const total = projectBugs.length;
    const progress = total === 0 ? 0 : Math.round((resolved / total) * 100);
    return { total, resolved, progress };
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const project: Project = {
      id: `PROJ-${Date.now()}`,
      name: newProject.name,
      description: newProject.description,
      lead: newProject.lead,
      status: 'Active',
      createdAt: new Date().toISOString()
    };
    onAddProject(project);
    setIsModalOpen(false);
    setNewProject({ name: '', description: '', lead: currentUser.name });
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => {
          const stats = getProjectStats(project.id);
          return (
            <div 
              key={project.id} 
              onClick={() => onViewProject(project)}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <i className="fas fa-folder"></i>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  project.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
                }`}>
                  {project.status}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 mb-2">{project.name}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-6 h-10">{project.description}</p>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="text-xs text-slate-400">
                    <p className="font-bold text-slate-800">{stats.total} Bugs</p>
                    <p>{stats.resolved} Resolved</p>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">{stats.progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-500" 
                    style={{ width: `${stats.progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                    {project.lead[0]}
                  </div>
                  <span className="text-xs font-medium text-slate-600">{project.lead}</span>
                </div>
                <span className="text-[10px] text-slate-400">{new Date(project.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}

        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center space-y-3 text-slate-400 hover:border-indigo-300 hover:text-indigo-400 transition-all group"
          >
            <div className="w-12 h-12 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center group-hover:border-indigo-300">
              <i className="fas fa-plus"></i>
            </div>
            <span className="font-semibold">Add New Project</span>
          </button>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-800">Create New Project</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Project Name</label>
                <input 
                  required
                  type="text" 
                  value={newProject.name}
                  onChange={e => setNewProject({...newProject, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                  placeholder="e.g. Mobile Application v2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Description</label>
                <textarea 
                  required
                  value={newProject.description}
                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                  rows={3}
                  placeholder="What is this project about?"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Project Lead</label>
                <select 
                  required
                  value={newProject.lead}
                  onChange={e => setNewProject({...newProject, lead: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium appearance-none"
                >
                  {users.map(user => (
                    <option key={user.id} value={user.name}>
                      {user.name} ({user.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98]"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectList;
