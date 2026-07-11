import React, { useState } from 'react';
import { 
  School, 
  Plus, 
  Search, 
  BookOpen, 
  Layers, 
  Unlink, 
  Users, 
  FileText,
  AlertCircle
} from 'lucide-react';

// Sample structural data mimicking your Flask serialize_rules output
const INITIAL_CLASSES_DATA = [
  {
    id: 1,
    class_name: "Class 10A",
    description: "Sophomore advanced tier level",
    class_subjects: [
      { id: 101, subject_id: 1, subject: { id: 1, subject_name: "Mathematics", subject_code: "MATH-10" } },
      { id: 102, subject_id: 2, subject: { id: 2, subject_name: "Physics", subject_code: "PHY-10" } }
    ],
    resources: [
      { id: 50, title: "Algebra Basics", resource_type: "NOTE" },
      { id: 51, title: "Kinematics Prep", resource_type: "PAST_PAPER" },
      { id: 52, title: "Vectors Assignment", resource_type: "ASSIGNMENT" }
    ],
    student_count: 840
  },
  {
    id: 2,
    class_name: "Class 11B",
    description: "Junior core requirements track",
    class_subjects: [
      { id: 103, subject_id: 3, subject: { id: 3, subject_name: "Biology", subject_code: "BIO-11" } }
    ],
    resources: [
      { id: 53, title: "Cell Structure Q&A", resource_type: "REVISION_QUESTION" }
    ],
    student_count: 320
  },
  {
    id: 3,
    class_name: "Class 9B",
    description: "Freshman introductory curriculum",
    class_subjects: [],
    resources: [], // Triggers the curriculum coverage gap warnings
    student_count: 0
  }
];

const GLOBAL_SUBJECTS_POOL = [
  { id: 1, subject_name: "Mathematics", subject_code: "MATH-10" },
  { id: 2, subject_name: "Physics", subject_code: "PHY-10" },
  { id: 3, subject_name: "Biology", subject_code: "BIO-11" },
  { id: 4, subject_name: "Chemistry", subject_code: "CHEM-10" }
];

export default function ClassesManagement() {
  const [classesList, setClassesList] = useState(INITIAL_CLASSES_DATA);
  const [selectedClassId, setSelectedClassId] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  // Form states for creating a new class
  const [newClassName, setNewClassName] = useState('');
  const [newClassDesc, setNewClassDesc] = useState('');

  // Find currently active class record
  const currentClass = classesList.find(c => c.id === selectedClassId) || classesList[0];

  // Calculate Resource Types Allocations for Right Side Panel
  const calculateResourceAllocation = () => {
    if (!currentClass || !currentClass.resources.length) return { NOTE: 0, REVISION_QUESTION: 0, PAST_PAPER: 0, ASSIGNMENT: 0 };
    const counts = { NOTE: 0, REVISION_QUESTION: 0, PAST_PAPER: 0, ASSIGNMENT: 0 };
    currentClass.resources.forEach(r => {
      if (counts[r.resource_type] !== undefined) counts[r.resource_type]++;
    });
    const total = currentClass.resources.length;
    return Object.keys(counts).reduce((acc, key) => {
      acc[key] = Math.round((counts[key] / total) * 100);
      return acc;
    }, {});
  };

  const allocationMetrics = calculateResourceAllocation();

  // Handler for mapping a ClassSubject bridge record (POST /api/class-subjects)
  const handleBindSubject = (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;

    const targetSubject = GLOBAL_SUBJECTS_POOL.find(s => s.id === parseInt(selectedSubjectId));
    // Prevent matching duplicates locally to safeguard unique constraints
    if (currentClass.class_subjects.some(cs => cs.subject_id === targetSubject.id)) return;

    const updatedClasses = classesList.map(c => {
      if (c.id === currentClass.id) {
        return {
          ...c,
          class_subjects: [
            ...c.class_subjects,
            { id: Date.now(), subject_id: targetSubject.id, subject: targetSubject }
          ]
        };
      }
      return c;
    });
    setClassesList(updatedClasses);
    setSelectedSubjectId('');
  };

  // Handler for destructive unlinking (DELETE /api/class-subjects/<id>)
  const handleUnbindSubject = (bridgeId) => {
    const updatedClasses = classesList.map(c => {
      if (c.id === currentClass.id) {
        return {
          ...c,
          class_subjects: c.class_subjects.filter(cs => cs.id !== bridgeId)
        };
      }
      return c;
    });
    setClassesList(updatedClasses);
  };

  // Handler for adding a completely fresh Class (POST /api/classes)
  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newClassRecord = {
      id: Date.now(),
      class_name: newClassName,
      description: newClassDesc,
      class_subjects: [],
      resources: [],
      student_count: 0
    };

    setClassesList([...classesList, newClassRecord]);
    setSelectedClassId(newClassRecord.id);
    setNewClassName('');
    setNewClassDesc('');
  };

  // Filter lists based on lookup matching patterns
  const filteredClasses = classesList.filter(c => 
    c.class_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start h-full text-zinc-100">
      
      {/* PANEL 1: CLASS DECK (Master Directory List) */}
      <div className="xl:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col gap-4 self-stretch min-h-[calc(100vh-12rem)]">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-zinc-200">System Class Deck</h2>
          <p className="text-[11px] text-zinc-500">Global core container levels</p>
        </div>

        {/* Create Class Inline Minimal Form */}
        <form onSubmit={handleCreateClass} className="space-y-2 p-2.5 bg-zinc-950 rounded-lg border border-zinc-800/60">
          <input 
            type="text"
            placeholder="e.g. Class 12C"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
            required
          />
          <input 
            type="text"
            placeholder="Class path description..."
            value={newClassDesc}
            onChange={(e) => setNewClassDesc(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
          />
          <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-1 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors">
            <Plus className="w-3 h-3" /> Initialize Class
          </button>
        </form>

        {/* Quick Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input 
            type="text"
            placeholder="Search classes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
          />
        </div>

        {/* Class Records Scroll Stack */}
        <div className="space-y-1.5 overflow-y-auto flex-1 pr-1">
          {filteredClasses.map((item) => {
            const isSelected = item.id === selectedClassId;
            const hasGaps = item.resources.length === 0;
            
            return (
              <div
                key={item.id}
                onClick={() => setSelectedClassId(item.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected 
                    ? 'bg-zinc-800 border-zinc-700 shadow-md shadow-black/20' 
                    : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-950/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">{item.class_name}</span>
                  <School className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-zinc-600'}`} />
                </div>
                <p className="text-[10px] text-zinc-500 truncate mt-0.5">{item.description || 'No descriptive context'}</p>
                
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/40">
                  <span className="text-[9px] text-zinc-400 flex items-center gap-1 font-mono">
                    <Users className="w-2.5 h-2.5 text-zinc-600" /> {item.student_count} slots
                  </span>
                  {hasGaps && (
                    <span className="text-[9px] px-1.5 py-0.5 bg-rose-950/30 text-rose-400 rounded border border-rose-900/30 font-medium">
                      Empty Core Gaps
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PANEL 2: SUBJECT BRIDGE WORKSPACE (Central Processing Mapping Platform) */}
      <div className="xl:col-span-2 space-y-6">
        
        {/* Active Structural Summary Header Banner */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-zinc-950 rounded text-[10px] font-mono border border-zinc-800 text-zinc-400">UUID MAP REF: #{currentClass.id}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-100 mt-1">{currentClass.class_name}</h1>
            <p className="text-xs text-zinc-400">{currentClass.description || "No system level workspace descriptions provided for this unit entry container."}</p>
          </div>

          {/* Quick Bridge Connector Insertion Panel */}
          <div className="mt-5 pt-4 border-t border-zinc-800/80">
            <h3 className="text-xs font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-sky-400" /> Bind Relational Curriculum Subjects
            </h3>
            <form onSubmit={handleBindSubject} className="flex gap-2">
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-zinc-700 flex-1"
              >
                <option value="">Choose an independent subject entity mapping definition...</option>
                {GLOBAL_SUBJECTS_POOL.map(subj => (
                  <option key={subj.id} value={subj.id}>
                    {subj.subject_name} [{subj.subject_code}]
                  </option>
                ))}
              </select>
              <button 
                type="submit" 
                disabled={!selectedSubjectId}
                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 disabled:bg-zinc-800 disabled:text-zinc-500 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
              >
                Construct Map Link
              </button>
            </form>
          </div>
        </div>

        {/* Bound Components Grid Collection */}
        <div>
          <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase mb-3">Currently Bound Subjects Architecture</h2>
          
          {currentClass.class_subjects.length === 0 ? (
            <div className="border border-dashed border-zinc-800 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-2 bg-zinc-900/10">
              <AlertCircle className="w-6 h-6 text-zinc-600" />
              <p className="text-xs text-zinc-500 max-w-xs">No active subject relations are verified for this class. Front-end mapping will display null records until constraints are initialized.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentClass.class_subjects.map((cs) => {
                // Calculate resources specific to this exact subject mapping configuration
                const subjectResourceCount = currentClass.resources.length; // placeholder metric matching structure
                
                return (
                  <div key={cs.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200 leading-none">{cs.subject.subject_name}</h4>
                          <span className="text-[10px] font-mono text-zinc-500 mt-1 block">{cs.subject.subject_code}</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleUnbindSubject(cs.id)}
                        className="p-1 hover:bg-rose-950/40 border border-transparent hover:border-rose-900/40 rounded text-zinc-600 hover:text-rose-400 transition-all group"
                        title="Sever Relationship Connection"
                      >
                        <Unlink className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-950 flex items-center justify-between text-[10px] text-zinc-400">
                      <span className="flex items-center gap-1 font-mono">
                        <FileText className="w-3 h-3 text-zinc-600" /> {subjectResourceCount} Resource Nodes Linked
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* PANEL 3: RELATIONAL METRICS (Right-hand Verification Sidecar Panel) */}
      <div className="xl:col-span-1 space-y-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-zinc-200">Relational Metrics Context</h3>
            <p className="text-[10px] text-zinc-500">Live configuration checks</p>
          </div>

          {/* Allocation Breakdown Metrics Progress Component */}
          <div className="space-y-3 bg-zinc-950 p-3 rounded-lg border border-zinc-800/60">
            <h4 className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Resource Enum Profile</h4>
            
            {currentClass.resources.length === 0 ? (
              <p className="text-[11px] text-zinc-600 italic">No resources to generate allocations profiles.</p>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(allocationMetrics).map(([enumKey, percentageValue]) => {
                  // Style colors based on target types
                  const colorMap = {
                    NOTE: 'bg-emerald-500',
                    REVISION_QUESTION: 'bg-amber-500',
                    PAST_PAPER: 'bg-purple-500',
                    ASSIGNMENT: 'bg-sky-500'
                  };
                  return (
                    <div key={enumKey} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-zinc-400">{enumKey}</span>
                        <span className="text-zinc-200 font-bold">{percentageValue}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className={`h-full ${colorMap[enumKey] || 'bg-zinc-500'}`} style={{ width: `${percentageValue}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Integrity Assurance Framework Verification */}
          <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800/60 space-y-2">
            <h4 className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Relational Controls</h4>
            <div className="text-[11px] space-y-1.5 text-zinc-500 leading-normal">
              <p>✔ Cascades configured: Dropping class record fires an automatic cascade cleanup on all mapped <code className="bg-zinc-900 px-1 py-0.5 font-mono text-[10px] text-zinc-300">ClassSubject</code> bridge rows.</p>
              <p>✔ Strict uniqueness: Database enforces a unique constraint key across <code className="bg-zinc-900 px-1 py-0.5 font-mono text-[10px] text-zinc-300">class_id</code> + <code className="bg-zinc-900 px-1 py-0.5 font-mono text-[10px] text-zinc-300">subject_id</code>.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}