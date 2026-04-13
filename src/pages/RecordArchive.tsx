import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  MagnifyingGlass, 
  ArrowClockwise,
  IdentificationCard 
} from '@phosphor-icons/react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ehtxzzkeukuaywrhkriy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVodHh6emtldWt1YXl3cmhrcml5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjA3Nzk2OSwiZXhwIjoyMDkxNjUzOTY5fQ.G8i_-KDn23Jj2u9X69XoCUcwen18ASP9o4VawPgdYDs';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function RecordArchive() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error) setStudents(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.roll_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Users size={32} weight="duotone" className="text-primary" />
            Student Records
          </h1>
          <p className="text-text-muted text-[11px] font-bold uppercase tracking-widest mt-1">Institutional Identity Database</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" weight="bold" />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by name or roll number..."
              className="bg-surface border border-border rounded-button h-11 pl-10 pr-4 text-sm focus:border-primary/50 outline-none transition-all w-72"
            />
          </div>
          <button 
            onClick={fetchStudents}
            className="w-11 h-11 flex items-center justify-center rounded-button border border-border bg-surface text-text-muted hover:text-primary hover:border-primary/30 transition-all shadow-sm active:scale-95"
          >
            <ArrowClockwise size={20} weight="bold" className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-card overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-[#12141c] border-b border-border">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Official Student Identity</th>
              <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Department & Batch</th>
              <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Roll Number</th>
              <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] text-right">Enrollment Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {loading ? (
              [1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-5"><div className="h-4 bg-border/20 rounded w-48" /></td>
                  <td className="px-6 py-5"><div className="h-4 bg-border/20 rounded w-32" /></td>
                  <td className="px-6 py-5"><div className="h-4 bg-border/20 rounded w-28" /></td>
                  <td className="px-6 py-5 text-right"><div className="h-4 bg-border/20 rounded w-20 ml-auto" /></td>
                </tr>
              ))
            ) : filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-primary/[0.01] transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 rounded-card border border-border bg-background flex items-center justify-center text-text-muted group-hover:text-primary group-hover:border-primary/20 transition-all shadow-inner">
                        <IdentificationCard size={20} weight="bold" />
                      </div>
                      <span className="font-semibold text-sm text-text-primary tracking-tight">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-text-muted uppercase">{student.department}</span>
                      <span className="text-[10px] text-text-muted/60 font-medium">Batch of {student.batch}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="font-mono text-[11px] px-2 py-1 bg-[#12141c] border border-border rounded text-primary font-bold">{student.roll_number}</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <span className="text-xs text-text-muted font-medium">{new Date(student.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-20 text-center text-text-muted/60 italic text-sm tracking-wide">
                  No institutional records found matching the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
