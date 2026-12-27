import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Contact, Tag } from '../types';
import { Users, Search, Plus, Trash2, Tag as TagIcon } from 'lucide-react';
import { SMOOTH_EASE } from './MotionPrimitives';

interface ContactManagerProps {
  contacts: Contact[];
  onOpenImportModal: () => void;
  onDeleteContact: (contactId: string) => void;
}

export const ContactManager: React.FC<ContactManagerProps> = ({
  contacts,
  onOpenImportModal,
  onDeleteContact,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tagFilter, setTagFilter] = useState<string>('all');

  const filteredContacts = contacts.filter((c) => {
    if (tagFilter !== 'all' && !c.tags.includes(tagFilter as Tag)) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      return (
        c.name.toLowerCase().includes(term) ||
        c.company.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term) ||
        c.program.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] bg-transparent text-slate-100 overflow-y-auto p-6 space-y-6 w-full">
      {/* Top Toolbar */}
      <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl shadow-slate-950/40">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-md min-w-[200px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter contacts by name, company, program, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 input-glow transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <TagIcon className="w-3.5 h-3.5" />
            <span>Category:</span>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="bg-slate-950/85 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 input-glow cursor-pointer transition-all"
            >
              <option value="all">All Tags</option>
              <option value="corporate">Corporate</option>
              <option value="fiscal-host">Fiscal Host</option>
              <option value="employee-nominator">Employee Nominator</option>
              <option value="local-sa">Local SA</option>
              <option value="foundation">Foundation</option>
            </select>
          </div>
        </div>

        <button
          onClick={onOpenImportModal}
          className="px-4 py-2 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.97] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Import / Add Contact</span>
        </button>
      </div>

      {/* Contacts Table */}
      <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl shadow-slate-950/40 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400 drop-shadow-[0_0_6px_rgba(129,140,248,0.6)]" />
            <h3 className="font-bold text-sm text-white">Contact Database</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {filteredContacts.length} Contacts listed
          </span>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
              <th className="py-2.5 px-3 font-medium">Name & Email</th>
              <th className="py-2.5 px-3 font-medium">Company</th>
              <th className="py-2.5 px-3 font-medium">Program</th>
              <th className="py-2.5 px-3 font-medium">Priority</th>
              <th className="py-2.5 px-3 font-medium">Tags</th>
              <th className="py-2.5 px-3 font-medium">Custom Variables</th>
              <th className="py-2.5 px-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filteredContacts.map((contact, idx) => (
              <motion.tr
                key={contact.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2), ease: SMOOTH_EASE }}
                className="hover:bg-indigo-950/25 transition-colors duration-150"
              >
                <td className="py-3 px-3">
                  <div className="font-bold text-indigo-300">{contact.name}</div>
                  <div className="text-[11px] text-slate-400 font-mono">{contact.email}</div>
                </td>
                <td className="py-3 px-3 font-semibold text-slate-200">{contact.company}</td>
                <td className="py-3 px-3 text-slate-300">{contact.program}</td>
                <td className="py-3 px-3 font-mono font-bold text-amber-400 tabular-nums">
                  P{contact.priority}
                </td>
                <td className="py-3 px-3 text-[11px] font-mono text-slate-300">
                  {contact.tags.join(' · ')}
                </td>
                <td className="py-3 px-3 text-[11px] font-mono text-slate-400">
                  {Object.entries(contact.custom_vars)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(' · ')}
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => onDeleteContact(contact.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-300 rounded-lg hover:bg-rose-500/15 transition-colors cursor-pointer"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
