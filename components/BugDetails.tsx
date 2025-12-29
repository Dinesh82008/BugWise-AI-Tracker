
import React, { useState, useEffect } from 'react';
import { Bug, BugStatus, Comment, User } from '../types';
import { generateBugSummary } from '../services/geminiService';

interface BugDetailsProps {
  bug: Bug;
  currentUser: User;
  onUpdateStatus: (id: string, status: BugStatus) => void;
  onAddComment: (id: string, comment: Comment) => void;
  onClose: () => void;
}

const BugDetails: React.FC<BugDetailsProps> = ({ bug, currentUser, onUpdateStatus, onAddComment, onClose }) => {
  const [commentText, setCommentText] = useState('');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      setIsSummarizing(true);
      const summary = await generateBugSummary(bug);
      setAiSummary(summary);
      setIsSummarizing(false);
    };
    fetchSummary();
  }, [bug]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      author: currentUser.name,
      text: commentText,
      createdAt: new Date().toISOString()
    };
    onAddComment(bug.id, newComment);
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-4">
            <span className="font-mono text-sm text-slate-400">{bug.id}</span>
            <h2 className="text-xl font-bold text-slate-800">{bug.title}</h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-200 text-slate-400 flex items-center justify-center transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Main Info */}
          <div className="flex-1 overflow-y-auto p-8 border-r border-slate-100">
            <div className="mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">AI Standup Summary</h3>
              <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl relative overflow-hidden">
                <i className="fas fa-sparkles absolute top-4 right-4 text-indigo-200"></i>
                {isSummarizing ? (
                  <div className="flex items-center space-x-3 text-indigo-400">
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span className="text-sm italic">Analyzing history and context...</span>
                  </div>
                ) : (
                  <p className="text-indigo-900 leading-relaxed italic font-medium">{aiSummary}</p>
                )}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Description</h3>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{bug.description}</p>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Discussion</span>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-500">{bug.comments.length} Comments</span>
              </h3>
              
              <div className="space-y-6">
                {bug.comments.map(c => (
                  <div key={c.id} className="flex space-x-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                      {c.author[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-bold text-slate-800">{c.author}</span>
                        <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl text-slate-700 text-sm border border-slate-100">
                        {c.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handlePostComment} className="mt-8">
                <textarea 
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Type a response..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
                    Post Comment
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 bg-slate-50 p-8 space-y-8">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Status</label>
              <select 
                value={bug.status}
                onChange={e => onUpdateStatus(bug.id, e.target.value as BugStatus)}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
              >
                {Object.values(BugStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Details</label>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Priority</span>
                  <span className="text-sm font-bold text-slate-800">{bug.priority}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Severity</span>
                  <span className="text-sm font-bold text-slate-800">{bug.severity}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Reporter</span>
                  <span className="text-sm font-medium text-slate-800">{bug.reporter}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Assignee</span>
                  <span className="text-sm font-medium text-indigo-600">{bug.assignee || 'Unassigned'}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Metadata</label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <i className="far fa-calendar text-slate-400 text-xs"></i>
                  <span className="text-xs text-slate-500 font-medium">Created: {new Date(bug.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="far fa-clock text-slate-400 text-xs"></i>
                  <span className="text-xs text-slate-500 font-medium">Updated: {new Date(bug.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Tags</label>
              <div className="flex flex-wrap gap-2">
                {bug.tags.map(t => (
                  <span key={t} className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-500 uppercase tracking-wider shadow-sm">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BugDetails;
