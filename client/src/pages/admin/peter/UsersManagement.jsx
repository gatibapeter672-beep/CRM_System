import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Shield, 
  ShieldAlert, 
  UserX, 
  UserCheck, 
  Key, 
  School, 
  Mail, 
  Sliders,
  AlertTriangle
} from 'lucide-react';

// Sample structural data mimicking your Flask serialize_rules output
const INITIAL_USERS_DATA = [
  {
    id: 12,
    name: "Peter Parker",
    email: "peter@academa.edu",
    role: "TEACHER",
    is_active: true,
    student_class: null, 
    assigned_classes: [
      { id: 1, class_name: "Class 10A" },
      { id: 2, "class_name": "Class 11B" }
    ]
  },
  {
    id: 84,
    name: "Miles Morales",
    email: "miles@academa.edu",
    role: "STUDENT",
    is_active: true,
    student_class: { id: 1, class_name: "Class 10A" },
    assigned_classes: []
  },
  {
    id: 95,
    name: "Gwen Stacy",
    email: "gwen@academa.edu",
    role: "TEACHER",
    is_active: false, // Triggers blocklist styling
    student_class: null,
    assigned_classes: []
  }
];

const GLOBAL_CLASSES_POOL = [
  { id: 1, class_name: "Class 10A", description: "Sophomore advanced tier level" },
  { id: 2, class_name: "Class 11B", description: "Junior core requirements track" },
  { id: 3, class_name: "Class 9B", description: "Freshman introductory curriculum" }
];

export default function UsersManagement() {
  const [usersList, setUsersList] = useState(INITIAL_USERS_DATA);
  const [selectedUserId, setSelectedUserId] = useState(12);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL'); // ALL, TEACHER, STUDENT
  
  // Selection hooks for adding relational maps
  const [selectedClassId, setSelectedClassId] = useState('');

  // Form states for initializing a fresh user account
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('STUDENT');
  const [newUserPassword, setNewUserPassword] = useState('');

  // Find currently active user record profile container
  const currentUser = usersList.find(u => u.id === selectedUserId) || usersList[0];

  // Calculate Metrics counts for Right Side Panel
  const teacherCount = usersList.filter(u => u.role === 'TEACHER').length;
  const studentCount = usersList.filter(u => u.role === 'STUDENT').length;

  // Handler for mapping a Class relation bridge
  const handleBindClass = (e) => {
    e.preventDefault();
    if (!selectedClassId || !currentUser) return;

    const targetClass = GLOBAL_CLASSES_POOL.find(c => c.id === parseInt(selectedClassId));

    const updatedUsers = usersList.map(u => {
      if (u.id === currentUser.id) {
        if (u.role === 'STUDENT') {
          // Students have strict 1-to-1 relationships
          return { ...u, student_class: targetClass };
        } else {
          // Teachers support multi-class bindings unique arrays
          if (u.assigned_classes.some(ac => ac.id === targetClass.id)) return u;
          return { ...u, assigned_classes: [...u.assigned_classes, targetClass] };
        }
      }
      return u;
    });

    setUsersList(updatedUsers);
    setSelectedClassId('');
  };

  // Handler for severing a structural relationship link
  const handleUnbindClass = (classId) => {
    const updatedUsers = usersList.map(u => {
      if (u.id === currentUser.id) {
        if (u.role === 'STUDENT') {
          return { ...u, student_class: null };
        } else {
          return { ...u, assigned_classes: u.assigned_classes.filter(c => c.id !== classId) };
        }
      }
      return u;
    });
    setUsersList(updatedUsers);
  };

  // Handler for micro mutations status updates (PATCH /api/users/<id>)
  const handleToggleActivity = (userId) => {
    const updatedUsers = usersList.map(u => {
      if (u.id === userId) {
        const nextState = !u.is_active;
        // UX Indicator context for audit logs hooks
        if (!nextState) {
          console.log(`[AUDIT EVENT] User #${u.id} killed session. Token appended to TokenBlocklist.`);
        }
        return { ...u, is_active: nextState };
      }
      return u;
    });
    setUsersList(updatedUsers);
  };

  // Handler for provisioning fresh accounts (POST /api/users)
  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const newUserRecord = {
      id: Date.now(),
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      is_active: true,
      student_class: null,
      assigned_classes: []
    };

    setUsersList([...usersList, newUserRecord]);
    setSelectedUserId(newUserRecord.id);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
  };

  // Filter pipeline queries
  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start h-full text-zinc-100">
      
      {/* PANEL 1: DIRECTORY FLOW CONTAINER */}
      <div className="xl:col-span-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col gap-4 self-stretch min-h-[calc(100vh-12rem)]">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-zinc-200">User Identity Deck</h2>
          <p className="text-[11px] text-zinc-500">Global account structural indices</p>
        </div>

        {/* Dynamic Filters Bar Selector */}
        <div className="grid grid-cols-3 gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800/80">
          {['ALL', 'TEACHER', 'STUDENT'].map((roleType) => (
            <button
              key={roleType}
              onClick={() => setRoleFilter(roleType)}
              className={`py-1 text-[9px] font-mono rounded font-bold uppercase tracking-tight transition-colors ${
                roleFilter === roleType 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/60' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {roleType === 'ALL' ? 'All Roles' : `${roleType}s`}
            </button>
          ))}
        </div>

        {/* Directory Query Input Layout */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input 
            type="text"
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
          />
        </div>

        {/* Scroll Directory Stack */}
        <div className="space-y-1.5 overflow-y-auto flex-1 pr-1">
          {filteredUsers.map((userItem) => {
            const isSelected = userItem.id === selectedUserId;
            const isTeacher = userItem.role === 'TEACHER';
            
            return (
              <div
                key={userItem.id}
                onClick={() => setSelectedUserId(userItem.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected 
                    ? 'bg-zinc-800 border-zinc-700 shadow-md shadow-black/20' 
                    : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-950/80'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex flex-col max-w-[70%]">
                    <span className="text-xs font-semibold text-zinc-200 truncate">{userItem.name}</span>
                    <span className="text-[10px] text-zinc-500 truncate font-mono">{userItem.email}</span>
                  </div>
                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold tracking-wide shrink-0 ${
                    isTeacher ? 'bg-indigo-950/40 text-indigo-400 border border-indigo-900/30' : 'bg-amber-950/40 text-amber-400 border border-amber-900/30'
                  }`}>
                    {userItem.role}
                  </span>
                </div>
                
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/40">
                  <span className="text-[9px] font-mono flex items-center gap-1">
                    <School className="w-2.5 h-2.5 text-zinc-600" /> 
                    {isTeacher 
                      ? `${userItem.assigned_classes.length} Maps Assigned` 
                      : (userItem.student_class?.class_name || 'Unassigned Class')
                    }
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${userItem.is_active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PANEL 2: PROFILE & RELATIONSHIP MAP WORKSPACE */}
      {currentUser && (
        <div className="xl:col-span-2 space-y-6">
          
          {/* Active Profile Header Control Panel Banner */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-zinc-950 rounded text-[10px] font-mono border border-zinc-800 text-zinc-400">UID REFERENCE: #{currentUser.id}</span>
                  <span className={`w-2 h-2 rounded-full ${currentUser.is_active ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-zinc-100 mt-1">{currentUser.name}</h1>
                <p className="text-xs text-zinc-400 flex items-center gap-1"><Mail className="w-3 h-3" /> {currentUser.email}</p>
              </div>

              {/* Security Direct Mutation System Switches */}
              <div className="flex items-center gap-1.5 shrink-0 bg-zinc-950/60 p-1.5 rounded-lg border border-zinc-800/80">
                <button
                  onClick={() => handleToggleActivity(currentUser.id)}
                  className={`px-3 py-1.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-all border ${
                    currentUser.is_active 
                      ? 'bg-rose-950/30 hover:bg-rose-950/60 text-rose-400 border-rose-900/40' 
                      : 'bg-emerald-950/30 hover:bg-emerald-950/60 text-emerald-400 border-emerald-900/40'
                  }`}
                >
                  {currentUser.is_active ? (
                    <>
                      <UserX className="w-3 h-3" /> Deactivate Account & Revoke JTI
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3 h-3" /> Reactivate Global Account Access
                    </>
                  )}
                </button>
                <button 
                  onClick={() => alert(`Transactional Command issued: Force security password reset hook for User #${currentUser.id}`)}
                  className="p-1.5 hover:bg-zinc-800 border border-transparent hover:border-zinc-700/60 rounded text-zinc-400 hover:text-zinc-200 transition-all"
                  title="Force Authentication Password Overwrite"
                >
                  <Key className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Map Binding Form Component Panel */}
            <div className="mt-5 pt-4 border-t border-zinc-800/80">
              <h3 className="text-xs font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-sky-400" /> Bind to School Core Class Containers
              </h3>
              <form onSubmit={handleBindClass} className="flex gap-2">
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-zinc-700 flex-1"
                >
                  <option value="">Choose an active structural class profile mapping definition...</option>
                  {GLOBAL_CLASSES_POOL.map(classEntity => (
                    <option key={classEntity.id} value={classEntity.id}>
                      {classEntity.class_name} — {classEntity.description}
                    </option>
                  ))}
                </select>
                <button 
                  type="submit" 
                  disabled={!selectedClassId}
                  className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 disabled:bg-zinc-800 disabled:text-zinc-500 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
                >
                  Construct Relational Bind
                </button>
              </form>
            </div>
          </div>

          {/* Bound Relationships Collection Display Layout */}
          <div>
            <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase mb-3">Currently Mapped Workspace Bindings</h2>
            
            {/* Condition check rendering based on dual role architectures */}
            {currentUser.role === 'STUDENT' ? (
              // Student strict 1-to-1 render view
              !currentUser.student_class ? (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-2 bg-zinc-900/10">
                  <AlertTriangle className="w-6 h-6 text-amber-500/80" />
                  <p className="text-xs text-zinc-500 max-w-xs">Student isolated outside the curriculum framework. Map container to restore authorization pipelines.</p>
                </div>
              ) : (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between border-l-4 border-l-amber-500">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                      <School className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200">{currentUser.student_class.class_name}</h4>
                      <p className="text-[10px] text-zinc-500">{currentUser.student_class.description}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleUnbindClass(currentUser.student_class.id)}
                    className="px-2.5 py-1 text-[10px] font-mono border border-zinc-800 text-zinc-400 bg-zinc-950 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-900/40 rounded transition-all"
                  >
                    Unlink Primary Room
                  </button>
                </div>
              )
            ) : (
              // Teacher array multi-class maps render view
              currentUser.assigned_classes.length === 0 ? (
                <div className="border border-dashed border-zinc-800 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-2 bg-zinc-900/10">
                  <ShieldAlert className="w-6 h-6 text-zinc-600" />
                  <p className="text-xs text-zinc-500 max-w-xs">Instructor possesses no classrooms assignment links. Resource dashboard nodes will evaluate to empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentUser.assigned_classes.map((ac) => (
                    <div key={ac.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors border-l-2 border-l-indigo-500">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                            <School className="w-4 h-4 text-indigo-400" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-zinc-200 leading-none">{ac.class_name}</h4>
                            <span className="text-[10px] text-zinc-500 mt-1 block truncate max-w-[140px]">{ac.description}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleUnbindClass(ac.id)}
                          className="px-2 py-1 bg-zinc-950 border border-zinc-800/80 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-900/30 rounded text-[9px] font-mono text-zinc-500 transition-all"
                        >
                          Sever Mapping
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* PANEL 3: MEMBERSHIP REGISTRATION & METRICS SIDECAR */}
      <div className="xl:col-span-1 space-y-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-zinc-200">Account Provisioning</h3>
            <p className="text-[10px] text-zinc-500">Initialize live operational records</p>
          </div>

          {/* Secure Inline Account Creation Registration Form */}
          <form onSubmit={handleCreateUser} className="space-y-2.5 p-3 bg-zinc-950 rounded-lg border border-zinc-800/60">
            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Full Legal Name</label>
              <input 
                type="text"
                placeholder="e.g. Gwen Stacy"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Corporate Email Address</label>
              <input 
                type="email"
                placeholder="gwen@academa.edu"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Polymorphic Core Role</label>
              <select 
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="STUDENT">STUDENT (Strict Single Map)</option>
                <option value="TEACHER">TEACHER (Multi-Map Array)</option>
              </select>
            </div>
            <div>
              <label className="block text-[9px] text-zinc-500 font-mono font-bold uppercase mb-1">Initialization Security Password</label>
              <input 
                type="password"
                placeholder="••••••••••••"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
              />
            </div>
            <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-1.5 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors mt-2">
              <Plus className="w-3 h-3" /> Commit Account Entry
            </button>
          </form>

          {/* Aggregate Role Distribution Graph Progress Indicators */}
          <div className="space-y-3 bg-zinc-950 p-3 rounded-lg border border-zinc-800/60">
            <h4 className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold font-mono">Role Enum Architecture</h4>
            
            <div className="space-y-2">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-zinc-400">INSTRUCTORS (TEACHERS)</span>
                  <span className="text-zinc-200 font-bold">{teacherCount} accounts</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${(teacherCount / usersList.length) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-zinc-400">ENROLLED STUDENTS</span>
                  <span className="text-zinc-200 font-bold">{studentCount} accounts</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: `${(studentCount / usersList.length) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Security Compliance Constraints Box */}
          <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800/60 space-y-1.5 text-[11px] text-zinc-500 leading-normal">
            <h4 className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold font-mono flex items-center gap-1"><Shield className="w-3 h-3 text-emerald-500" /> Identity Policies</h4>
            <p>✔ State Synchronization: Revoking access kills active active-tokens within the global caching router.</p>
            <p>✔ Unique Constraints: Database handles strict indexing keys across all email definitions.</p>
          </div>
        </div>
      </div>

    </div>
  );
}