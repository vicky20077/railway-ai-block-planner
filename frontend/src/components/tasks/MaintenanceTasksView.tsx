import React, { useState } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  Radio,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ChevronUp,
  ChevronDown as ChevronDownIcon,
  Filter,
  X
} from 'lucide-react';
import { MaintenanceTask } from '../../services/types';
import { api } from '../../services/api';

interface MaintenanceTasksViewProps {
  tasks: MaintenanceTask[];
  onRefresh: () => void;
  onSelectTask: (task: MaintenanceTask) => void;
  onAddTask: () => void;
}

const DEPT_STYLES: Record<string, string> = {
  TMS:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  SMMS: 'bg-purple-50  text-purple-700  border-purple-200',
  TDMS: 'bg-blue-50    text-blue-700    border-blue-200',
  COA:  'bg-amber-50   text-amber-700   border-amber-200',
};

const STATUS_STYLES: Record<string, string> = {
  PENDING:   'bg-amber-50   text-amber-700   border-amber-200',
  SCHEDULED: 'bg-blue-50    text-blue-700    border-blue-200',
  APPROVED:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-slate-50   text-slate-600   border-slate-200',
};

const PRIORITY_SCORE_COLOR = (score: number) => {
  if (score >= 85) return 'bg-red-600 text-white';
  if (score >= 65) return 'bg-amber-500 text-white';
  if (score >= 45) return 'bg-blue-600 text-white';
  return 'bg-emerald-600 text-white';
};

const SECTIONS = [
  { id: 'ALL',      name: 'All Sections' },
  { id: 'CSTM-DDR', name: 'CSMT – Dadar' },
  { id: 'DDR-CLA',  name: 'Dadar – Kurla' },
  { id: 'CLA-THN',  name: 'Kurla – Thane' },
  { id: 'THN-KYN',  name: 'Thane – Kalyan' },
  { id: 'KYN-KJT',  name: 'Kalyan – Karjat' },
  { id: 'KJT-LON',  name: 'Karjat – Lonavla' },
];

export const MaintenanceTasksView: React.FC<MaintenanceTasksViewProps> = ({
  tasks,
  onRefresh,
  onSelectTask,
  onAddTask,
}) => {
  const [search, setSearch]         = useState('');
  const [dept, setDept]             = useState('ALL');
  const [priority, setPriority]     = useState('ALL');
  const [section, setSection]       = useState('ALL');
  const [isIngesting, setIngesting] = useState(false);
  const [ingestMsg, setIngestMsg]   = useState<string | null>(null);
  const [sortKey, setSortKey]       = useState<'ai_score' | 'due_date'>('ai_score');
  const [sortAsc, setSortAsc]       = useState(false);

  const handleIngest = async (sys: 'TMS' | 'SMMS' | 'TDMS') => {
    setIngesting(true);
    try {
      const res = await api.ingestSyntheticFeed(sys);
      setIngestMsg(`✓ ${sys} sensor ingested: ${res.ingested_task.title}`);
      onRefresh();
      setTimeout(() => setIngestMsg(null), 5000);
    } catch {
      setIngestMsg('Ingestion failed — backend may be offline.');
    } finally {
      setIngesting(false);
    }
  };

  const toggleSort = (key: 'ai_score' | 'due_date') => {
    if (sortKey === key) { setSortAsc(a => !a); } else { setSortKey(key); setSortAsc(false); }
  };

  const filtered = tasks
    .filter(t => {
      const q = search.toLowerCase();
      return (
        (t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.section_name.toLowerCase().includes(q)) &&
        (dept === 'ALL' || t.department === dept) &&
        (priority === 'ALL' || t.priority === priority) &&
        (section === 'ALL' || t.section_id === section)
      );
    })
    .sort((a, b) => {
      if (sortKey === 'ai_score') return sortAsc ? a.ai_score - b.ai_score : b.ai_score - a.ai_score;
      return sortAsc
        ? a.due_date.localeCompare(b.due_date)
        : b.due_date.localeCompare(a.due_date);
    });

  const hasFilters = dept !== 'ALL' || priority !== 'ALL' || section !== 'ALL' || search !== '';

  const clearFilters = () => { setDept('ALL'); setPriority('ALL'); setSection('ALL'); setSearch(''); };

  const SortIcon = ({ k }: { k: typeof sortKey }) =>
    sortKey === k
      ? sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDownIcon className="w-3 h-3" />
      : <ChevronDownIcon className="w-3 h-3 opacity-25" />;

  return (
    <div className="space-y-4">
      {/* ── Top Bar ── */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-900">Task Registry</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {tasks.length} total tasks · {tasks.filter(t => t.priority === 'CRITICAL').length} critical · {tasks.filter(t => t.is_overdue).length} overdue
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Ingest buttons */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 px-1.5">Ingest Live Feed:</span>
            {(['TMS', 'SMMS', 'TDMS'] as const).map(sys => (
              <button
                key={sys}
                onClick={() => handleIngest(sys)}
                disabled={isIngesting}
                className={`px-2 py-1 text-[11px] font-bold rounded-md border transition-all disabled:opacity-50 ${
                  sys === 'TMS'  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' :
                  sys === 'SMMS' ? 'bg-purple-50  text-purple-700  border-purple-200  hover:bg-purple-100' :
                                   'bg-blue-50    text-blue-700    border-blue-200    hover:bg-blue-100'
                }`}
              >
                <Radio className="w-3 h-3 inline mr-1 animate-pulse" />
                {sys}
              </button>
            ))}
          </div>

          <button
            onClick={onAddTask}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Task
          </button>
        </div>
      </div>

      {/* ── Ingest feedback ── */}
      {ingestMsg && (
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold ${
          ingestMsg.startsWith('✓')
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {ingestMsg.startsWith('✓')
            ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            : <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />}
          {ingestMsg}
        </div>
      )}

      {/* ── Filters & Search ── */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, ID or section…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <select value={dept}     onChange={e => setDept(e.target.value)}     className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none">
          <option value="ALL">All Departments</option>
          <option value="TMS">TMS (Track)</option>
          <option value="SMMS">SMMS (Signal)</option>
          <option value="TDMS">TDMS (Traction)</option>
        </select>

        <select value={priority} onChange={e => setPriority(e.target.value)} className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none">
          <option value="ALL">All Priorities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select value={section}  onChange={e => setSection(e.target.value)}  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none">
          {SECTIONS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <div className="flex items-center gap-2 ml-auto">
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-red-600 font-medium transition-colors">
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
          <span className="text-[11px] text-slate-400 font-medium">
            Showing <strong className="text-slate-700">{filtered.length}</strong> of {tasks.length}
          </span>
          <button onClick={onRefresh} title="Refresh data" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Filter className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">No tasks match your filters</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing the department or priority filter</p>
            <button onClick={clearFilters} className="mt-4 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4">
                    <button onClick={() => toggleSort('ai_score')} className="flex items-center gap-1 hover:text-slate-900 transition-colors">
                      Score <SortIcon k="ai_score" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Task</th>
                  <th className="py-3 px-4">Dept</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Block Type</th>
                  <th className="py-3 px-4">
                    <button onClick={() => toggleSort('due_date')} className="flex items-center gap-1 hover:text-slate-900 transition-colors">
                      Due Date <SortIcon k="due_date" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(t => (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                  >
                    {/* Score */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center justify-center w-9 h-7 rounded-lg font-extrabold text-xs shadow-xs ${PRIORITY_SCORE_COLOR(t.ai_score)}`}>
                        {t.ai_score}
                      </span>
                    </td>

                    {/* Task title + ID */}
                    <td className="py-3 px-4 max-w-[220px]">
                      <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{t.title}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{t.id} · {t.estimated_duration_hrs}h</p>
                    </td>

                    {/* Dept */}
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${DEPT_STYLES[t.department] || DEPT_STYLES.COA}`}>
                        {t.department}
                      </span>
                    </td>

                    {/* Section */}
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800 text-[11px]">{t.section_name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{t.track}</p>
                    </td>

                    {/* Block type */}
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{t.required_block_type}</span>
                    </td>

                    {/* Due date */}
                    <td className="py-3 px-4">
                      <p className="font-mono text-slate-700 text-[11px]">{t.due_date}</p>
                      {t.is_overdue && (
                        <span className="flex items-center gap-0.5 text-[10px] text-red-600 font-bold mt-0.5">
                          <AlertTriangle className="w-3 h-3" /> {t.overdue_days}d overdue
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_STYLES[t.status] || STATUS_STYLES.PENDING}`}>
                        {t.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={e => { e.stopPropagation(); onSelectTask(t); }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-blue-600 hover:bg-blue-50 text-[11px] font-bold transition-colors"
                        title="View AI explainability breakdown"
                      >
                        AI Explain <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Table footer hint */}
      <p className="text-center text-[10px] text-slate-400">
        Click any row to view the full AI explainability breakdown · Scroll right on small screens to see all columns
      </p>
    </div>
  );
};
