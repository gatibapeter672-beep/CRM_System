import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  UploadCloud, 
  BookOpen, 
  BarChart3, 
  FolderSync, 
  Eye, 
  Download, 
  FileText,
  Search,
  CheckCircle2
} from 'lucide-react';

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState('Workspace');
  
  // Interactive form states for the Resource Publisher
  const [title, setTitle] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [resourceType, setResourceType] = useState('NOTE');
  const [fileName, setFileName] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Structural sample aggregates matching your relationship queries
  const stats = {
    totalUploads: 48,
    uniqueViews: 342,
    totalDownloads: 1105
  };

  const assignedClasses = [
    { id: 1, name: 'Class 10A', subject: 'Advanced Mathematics', code: 'MATH-10A', uploadsCount: 26 },
    { id: 2, name: 'Class 11B', subject: 'Applied Physics', code: 'PHYS-11B', uploadsCount: 22 },
  ];

  const recentEngagement = [
    { id: 101, title: '2026_Math_Mock_Solutions.pdf', type: 'PAST_PAPER', views: 84, downloads: 72 },
    { id: 102, title: 'Calculus_Ch3_Notes.pdf', type: 'NOTE', views: 124, downloads: 95 },
    { id: 103, title: 'Physics_Lab_Safety_v2.pdf', type: 'ASSIGNMENT', views: 42, downloads: 18 },
  ];

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title || !selectedClass || !fileName) return;

    // This mimics sending a payload to your Flask backend: resource_model.py
    const payload = {
      title,
      class_id: selectedClass,
      resource_type: resourceType,
      file_name: fileName,
      file_path: `/uploads/resources/${fileName.replaceAll(' ', '_')}`,
      file_size: 1048576, // 1MB mock data representation
      file_type: 'application/pdf'
    };

    console.log("Submitting resource object payload down the pipe:", payload);
    setUploadSuccess(true);
    
    // Clear form inputs
    setTimeout(() => {
      setUploadSuccess(false);
      setTitle('');
      setSelectedClass('');
      setFileName('');
    }, 3000);
  };

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      
      {/* 1. TEACHER NAVIGATION SIDEBAR */}
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col justify-between z-10">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-zinc-800 gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-bold tracking-wider text-xl bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              ACADEMA
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded">Faculty</span>
          </div>

          <nav className="p-4 space-y-1.5">
            {[
              { name: 'Workspace', icon: LayoutDashboard },
              { name: 'My Uploads', icon: BookOpen },
              { name: 'My Classes', icon: FolderSync },
              { name: 'Insights', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                    isActive 
                      ? 'bg-zinc-800 text-zinc-100 border border-zinc-700 shadow-lg' 
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-zinc-400 group-hover:text-zinc-300'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User context footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-sm text-amber-400">
            TR
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-zinc-300">Prof. Aris</span>
            <span className="text-[10px] text-zinc-500">STEM Department Faculty</span>
          </div>
        </div>
      </aside>

      {/* RIGHT WORKSPACE FLUID GRID */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* COMMAND TOP NAVIGATION BAR */}
        <header className="h-16 border-b border-zinc-800 bg-zinc-900/60 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search your resources, classes, documents..." 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:border-zinc-700 transition-colors text-zinc-300 placeholder-zinc-600"
            />
          </div>
          <div className="text-xs text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-md font-medium">
            Academic Term: <span className="text-amber-400 font-semibold">Active</span>
          </div>
        </header>

        {/* CANVAS CANVAS WORKSPACE VIEW */}
        <main className="flex-1 overflow-y-auto p-8">
          {activeTab === 'Workspace' && (
            <div className="max-w-6xl mx-auto space-y-6">
              
              <div>
                <h1 className="text-xl font-bold tracking-tight text-zinc-100">Teacher Workspace</h1>
                <p className="text-xs text-zinc-500">Deploy structural curriculum resources and track live student material engagement metrics.</p>
              </div>

              {/* THREE COLUMN STAT ROW */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl shadow-xl">
                  <span className="text-xs font-medium text-zinc-400 block mb-2">Total Content Pieces</span>
                  <div className="text-2xl font-bold tracking-tight text-zinc-100">{stats.totalUploads} <span className="text-xs font-normal text-zinc-500">Files Uploaded</span></div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl shadow-xl">
                  <span className="text-xs font-medium text-zinc-400 block mb-2">Unique Student Views</span>
                  <div className="text-2xl font-bold tracking-tight text-zinc-100 flex items-baseline gap-2">
                    <span>{stats.uniqueViews}</span>
                    <span className="text-xs font-normal text-amber-400 flex items-center gap-0.5"><Eye className="w-3 h-3" /> Reads</span>
                  </div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl shadow-xl">
                  <span className="text-xs font-medium text-zinc-400 block mb-2">Resource Downloads</span>
                  <div className="text-2xl font-bold tracking-tight text-zinc-100 flex items-baseline gap-2">
                    <span>{stats.totalDownloads}</span>
                    <span className="text-xs font-normal text-sky-400 flex items-center gap-0.5"><Download className="w-3 h-3" /> Times</span>
                  </div>
                </div>
              </div>

              {/* TWIN CARD GRID LAYOUT */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* ⚡ INSTANT RESOURCE PUBLISHER PANEL */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl">
                  <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-3">
                    <UploadCloud className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-semibold text-zinc-200">Instant Resource Publisher</h3>
                  </div>

                  <form onSubmit={handlePublish} className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">Resource Title</label>
                      <input 
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Quantum Mechanics Introduction"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700 placeholder-zinc-700"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">Target Class Route</label>
                        <select 
                          value={selectedClass}
                          onChange={(e) => setSelectedClass(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-700"
                          required
                        >
                          <option value="">Choose Class...</option>
                          {assignedClasses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">Content Type (Database Enum)</label>
                        <select 
                          value={resourceType}
                          onChange={(e) => setResourceType(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-700 font-mono"
                        >
                          <option value="NOTE">NOTE</option>
                          <option value="REVISION_QUESTION">REVISION_QUESTION</option>
                          <option value="PAST_PAPER">PAST_PAPER</option>
                          <option value="ASSIGNMENT">ASSIGNMENT</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1">File Designation Metadata</label>
                      <input 
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder="e.g., lecture_notes_v1.pdf"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-400 font-mono focus:outline-none focus:border-zinc-700 placeholder-zinc-700"
                        required
                      />
                    </div>

                    <button 
                      type="submit" 
                      className={`w-full font-semibold text-xs py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 border ${
                        uploadSuccess 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/40' 
                          : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border-transparent'
                      }`}
                    >
                      {uploadSuccess ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 animate-bounce" /> Published Complete!
                        </>
                      ) : (
                        "Publish to Class Library 🚀"
                      )}
                    </button>
                  </form>
                </div>

                {/* 📊 CONTENT ENGAGEMENT TRACKER PANEL */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-3">
                      <BarChart3 className="w-4 h-4 text-sky-400" />
                      <h3 className="text-sm font-semibold text-zinc-200">Content Engagement Insights</h3>
                    </div>
                    <div className="space-y-3">
                      {recentEngagement.map((resource) => (
                        <div key={resource.id} className="bg-zinc-950/40 border border-zinc-800/80 rounded-lg p-3 flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-mono font-medium text-zinc-200 truncate max-w-[240px] block">"{resource.title}"</span>
                            <span className="text-[9px] font-mono font-bold bg-zinc-900 text-zinc-500 border border-zinc-800 px-1 py-0.5 rounded">{resource.type}</span>
                          </div>
                          <div className="flex gap-4 items-center text-[11px] text-zinc-500">
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3 text-zinc-600" /> <strong className="text-zinc-400">{resource.views}</strong> views</span>
                            <span className="flex items-center gap-1"><Download className="w-3 h-3 text-zinc-600" /> <strong className="text-zinc-400">{resource.downloads}</strong> downloads</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-600 text-right font-mono mt-4 block">Linked to ResourceView Relations</span>
                </div>
              </div>

              {/* BOTTOM ROW: CLASS SUBJECTS MAPPER ASSIGNMENTS MATRIX */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl">
                <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-3">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-zinc-200">My Assigned Classes & Active Subjects Matrix</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignedClasses.map((item) => (
                    <div key={item.id} className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 flex items-center justify-between group hover:border-zinc-700 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <h4 className="text-sm font-bold text-zinc-200">{item.name}</h4>
                          <span className="text-[10px] text-zinc-500 font-mono tracking-wider">[{item.code}]</span>
                        </div>
                        <p className="text-xs text-zinc-400 font-medium">{item.subject}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono block text-zinc-400 font-bold">{item.uploadsCount} <span className="text-[10px] font-normal text-zinc-600">files</span></span>
                        <button className="text-[10px] text-amber-400 font-semibold hover:underline mt-1 block">
                          Manage Library 🔗
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {activeTab !== 'Workspace' && (
            <div className="max-w-6xl mx-auto h-64 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 text-sm">
              {activeTab} Workspace Frame Core Controller Placeholder
            </div>
          )}
        </main>
      </div>
    </div>
  );
}