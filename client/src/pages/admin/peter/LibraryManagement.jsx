import React, { useState } from 'react';
import { 
  Library, 
  Plus, 
  Search, 
  FileText, 
  Download, 
  Trash2, 
  Tag, 
  Activity, 
  Layers,
  School
} from 'lucide-react';

// Sample low-stress structural records mimicking your Flask model rules
const INITIAL_RESOURCES = [
  { id: 101, title: '2026_Math_Mock.pdf', type: 'EXAM', tag: '#ExamPrep', class_id: 1, class_name: 'Class 10A', downloads: 142 },
  { id: 102, title: 'Bio_Ch3_Notes.pdf', type: 'NOTE', tag: '#Revision', class_id: 2, class_name: 'Class 11B', downloads: 98 },
  { id: 103, title: 'Chem_Lab_V4.pdf', type: 'LAB', tag: '#LabWork', class_id: 1, class_name: 'Class 10A', downloads: 84 },
];

const SIMPLE_CLASSES_POOL = [
  { id: 1, class_name: "Class 10A" },
  { id: 2, class_name: "Class 11B" },
  { id: 3, class_name: "Class 9B" }
];

export default function LibraryManagement() {
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL, NOTE, EXAM, LAB
  
  // Lightweight trace stack replacing the massive Audit microservice
  const [traceLogs, setTraceLogs] = useState([
    { time: '16:40', action: 'System Init', detail: 'Library repository initialized.' },
  ]);

  // Form states for adding records via POST /api/resources
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('NOTE');
  const [newTag, setNewTag] = useState('#Revision');
  const [newClassId, setNewClassId] = useState('');

  // Push lightweight trace notification entries dynamically
  const logEvent = (action, detail) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setTraceLogs(prev => [{ time: timeStr, action, detail }, ...prev]);
  };

  // Create document asset record pipeline handler
  const handleUploadResource = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newClassId) return;

    const matchedClass = SIMPLE_CLASSES_POOL.find(c => c.id === parseInt(newClassId));

    const freshAsset = {
      id: Date.now(),
      title: newTitle.endsWith('.pdf') ? newTitle : `${newTitle}.pdf`,
      type: newType,
      tag: newTag,
      class_id: matchedClass.id,
      class_name: matchedClass.class_name,
      downloads: 0
    };

    setResources([...resources, freshAsset]);
    logEvent('Asset Uploaded', `"${freshAsset.title}" linked to ${freshAsset.class_name}`);
    
    // Clear states
    setNewTitle('');
    setNewClassId('');
  };

  // Delete document asset row pipeline handler (DELETE /api/resources/<id>)
  const handleVaporizeResource = (id, title) => {
    if (!confirm(`Are you absolutely sure you want to delete "${title}"?`)) return;
    
    setResources(resources.filter(r => r.id !== id));
    logEvent('Asset Vaporized', `"${title}" dropped from DB.`);
  };

  // Pipeline execution filters
  const filteredResources = resources.filter(res => {
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || res.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start text-zinc-100">
      
      {/* PANEL 1: MAIN RESOURCE DATA DECK GRID (w-3/4) */}
      <div className="xl:col-span-3 space-y-4">
        
        {/* Context Control Bar Filters */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between shadow-sm">
          {/* Dynamic Tabs selectors */}
          <div className="flex gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800/60 w-full md:w-auto">
            {['ALL', 'NOTE', 'EXAM', 'LAB'].map((docType) => (
              <button
                key={docType}
                onClick={() => setTypeFilter(docType)}
                className={`px-3 py-1 text-[10px] font-mono rounded font-bold transition-all ${
                  typeFilter === docType 
                    ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/60 shadow-inner' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {docType === 'ALL' ? 'All Assets' : `${docType}s`}
              </button>
            ))}
          </div>

          {/* Core Text Filter Search */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input 
              type="text"
              placeholder="Search assets or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
            />
          </div>
        </div>

        {/* Dynamic Resource Cards Repository Layout */}
        {filteredResources.length === 0 ? (
          <div className="h-48 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 text-xs">
            No academic assets matched the current pipeline parameters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredResources.map((asset) => (
              <div 
                key={asset.id} 
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700/80 transition-all shadow-md group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="p-2 bg-zinc-950 border border-zinc-800/80 rounded-lg text-emerald-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 bg-zinc-950 rounded border border-zinc-800 text-zinc-500 font-bold uppercase tracking-wider">
                      {asset.type}
                    </span>
                  </div>
                  
                  <h3 className="text-xs font-semibold text-zinc-200 line-clamp-2 pr-2" title={asset.title}>
                    {asset.title}
                  </h3>
                  
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 bg-zinc-950 rounded text-zinc-400 border border-zinc-900 flex items-center gap-1">
                      <School className="w-2.5 h-2.5 text-zinc-600" /> {asset.class_name}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 bg-zinc-950 rounded text-amber-400 border border-zinc-900 flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5 text-zinc-600" /> {asset.tag}
                    </span>
                  </div>
                </div>

                {/* Card Action Control Toolbar FOOTER */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800/40 text-[10px] text-zinc-500 font-mono">
                  <span><strong>{asset.downloads}</strong> downloads</span>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => alert(`Issuing resource file buffer stream download for: ${asset.title}`)}
                      className="p-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition-colors"
                      title="Download Asset Document Source"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => handleVaporizeResource(asset.id, asset.title)}
                      className="p-1.5 bg-zinc-950 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-900/30 text-zinc-500 hover:text-rose-400 rounded transition-colors"
                      title="Vaporize Database Row Entry"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* PANEL 2: SINGLE-STEP UPLOAD & INLINE LOG SWITCH (w-1/4) */}
      <div className="xl:col-span-1 space-y-4">
        
        {/* Upload Container Component */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4 shadow-sm">
          <div>
            <h3 className="text-xs font-semibold text-zinc-200">Asset Provisioning</h3>
            <p className="text-[10px] text-zinc-500">Append digital assets to active containers</p>
          </div>

          <form onSubmit={handleUploadResource} className="space-y-2.5 p-3 bg-zinc-950 rounded-lg border border-zinc-800/60">
            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Document File Title</label>
              <input 
                type="text"
                placeholder="e.g. 2026_Physics_Final"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                required
              />
            </div>

            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Document Model Scope</label>
              <select 
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="NOTE">NOTE (Lecture Study Guides)</option>
                <option value="EXAM">EXAM (Mocks & Evaluators)</option>
                <option value="LAB">LAB (Practical Runbooks)</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Target Distribution Class</label>
              <select 
                value={newClassId}
                onChange={(e) => setNewClassId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
                required
              >
                <option value="">Choose profile target...</option>
                {SIMPLE_CLASSES_POOL.map(cls => (
                  <option key={cls.id} value={cls.id}>{cls.class_name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Search Identifier Index (Tag)</label>
              <select 
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="#Revision">#Revision</option>
                <option value="#ExamPrep">#ExamPrep</option>
                <option value="#LabWork">#LabWork</option>
                <option value="#Handout">#Handout</option>
              </select>
            </div>

            <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-1.5 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors mt-2">
              <Plus className="w-3 h-3" /> Push Resource to Core
            </button>
          </form>
        </div>

        {/* COMPACT SYSTEM TRACE EVENT LOGGER (Replaced heavy Audit tab) */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-zinc-800/80">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <div>
              <h4 className="text-xs font-semibold text-zinc-200">System Trace Deck</h4>
              <p className="text-[9px] text-zinc-500">Live memory mutation logs</p>
            </div>
          </div>

          <div className="font-mono text-[10px] space-y-2 max-h-48 overflow-y-auto pr-1">
            {traceLogs.map((log, index) => (
              <div key={index} className="flex flex-col gap-0.5 border-b border-zinc-800/40 pb-1.5 last:border-0">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600">[{log.time}]</span>
                  <span className="text-zinc-400 font-bold text-[9px] uppercase bg-zinc-950 px-1 rounded border border-zinc-900">
                    {log.action}
                  </span>
                </div>
                <p className="text-zinc-500 leading-normal">{log.detail}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}