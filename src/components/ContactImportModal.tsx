import React, { useState } from 'react';
import { Contact, Tag, Priority } from '../types';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  Clipboard, 
  UserPlus, 
  AlertTriangle, 
  CheckCircle, 
  Sparkles,
  Link as LinkIcon
} from 'lucide-react';

interface ContactImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingContacts: Contact[];
  onImportContacts: (newContacts: Omit<Contact, 'id' | 'created_at'>[]) => void;
}

export const ContactImportModal: React.FC<ContactImportModalProps> = ({
  isOpen,
  onClose,
  existingContacts,
  onImportContacts,
}) => {
  const [activeTab, setActiveTab] = useState<'paste' | 'csv' | 'manual'>('paste');
  const [rawText, setRawText] = useState<string>('');
  const [csvContent, setCsvContent] = useState<string>('');

  // Manual Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [program, setProgram] = useState('');
  const [source, setSource] = useState('Research');
  const [priority, setPriority] = useState<Priority>(4);
  const [selectedTag, setSelectedTag] = useState<Tag>('corporate');
  const [customLanguage, setCustomLanguage] = useState('');
  const [customTier, setCustomTier] = useState('');

  if (!isOpen) return null;

  // Auto-Parse Paste Box with Regex
  const parseRawText = (): Omit<Contact, 'id' | 'created_at'>[] => {
    const lines = rawText.split('\n').filter((l) => l.trim().length > 0);
    const parsed: Omit<Contact, 'id' | 'created_at'>[] = [];

    // Regex matchers for emails and name formats
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;

    lines.forEach((line) => {
      const emailMatch = line.match(emailRegex);
      if (emailMatch) {
        const foundEmail = emailMatch[1].toLowerCase();

        // Extract name before <email> or before -
        let extractedName = 'Sponsorship Lead';
        if (line.includes('<')) {
          extractedName = line.split('<')[0].replace(/['"]/g, '').trim();
        } else if (line.includes('-')) {
          extractedName = line.split('-')[0].replace(foundEmail, '').trim();
        } else {
          extractedName = line.split(foundEmail)[0].trim() || 'Sponsorship Lead';
        }

        // Extract Company / Program guess
        let extractedCompany = 'Target Organization';
        let extractedProgram = 'Open Source Grant';

        const emailDomain = foundEmail.split('@')[1];
        if (emailDomain.includes('microsoft')) {
          extractedCompany = 'Microsoft';
          extractedProgram = 'Microsoft FOSS Fund';
        } else if (emailDomain.includes('opencollective')) {
          extractedCompany = 'Open Source Collective';
          extractedProgram = 'OSC Fiscal Host';
        } else if (emailDomain.includes('github')) {
          extractedCompany = 'GitHub';
          extractedProgram = 'GitHub Sponsors';
        } else if (emailDomain.includes('canonical') || emailDomain.includes('ubuntu')) {
          extractedCompany = 'Canonical / Ubuntu';
          extractedProgram = 'Ubuntu Community Sponsorship';
        } else if (emailDomain.includes('linuxfoundation')) {
          extractedCompany = 'Linux Foundation';
          extractedProgram = 'LF Training Grant';
        } else {
          const domainName = emailDomain.split('.')[0];
          extractedCompany = domainName.charAt(0).toUpperCase() + domainName.slice(1);
          extractedProgram = `${extractedCompany} Sponsorship`;
        }

        parsed.push({
          name: extractedName || 'Sponsorship Lead',
          email: foundEmail,
          company: extractedCompany,
          program: extractedProgram,
          source: 'Pasted Research List',
          priority: 4,
          tags: [emailDomain.includes('opencollective') ? 'fiscal-host' : 'corporate'],
          custom_vars: {
            language: 'English',
            tier: 'Tier 1 Sponsor',
          },
        });
      }
    });

    return parsed;
  };

  const parsedPastedContacts = parseRawText();

  const handleExecuteImport = () => {
    if (activeTab === 'paste') {
      if (parsedPastedContacts.length > 0) {
        onImportContacts(parsedPastedContacts);
        onClose();
      }
    } else if (activeTab === 'manual') {
      if (email && company) {
        onImportContacts([
          {
            name: name || 'Sponsorship Lead',
            email: email.toLowerCase().trim(),
            company,
            program: program || 'Sponsorship Program',
            source: source || 'Manual Add',
            priority,
            tags: [selectedTag],
            custom_vars: {
              language: customLanguage || 'English',
              tier: customTier || 'Champion',
            },
          },
        ]);
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Import Contacts</h3>
              <p className="text-xs text-slate-400">Add sponsorship leads to SponsorFlow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Import Mode Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 pt-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('paste')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'paste'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clipboard className="w-3.5 h-3.5" />
            <span>Copy-Paste Text</span>
          </button>

          <button
            onClick={() => setActiveTab('manual')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'manual'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Manual Form</span>
          </button>
        </div>

        {/* Modal Content Area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'paste' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Paste any raw research text or email list below. SponsorFlow auto-parses name, email, company, and program using smart regex:
              </p>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`Example:\nSarah Chen <sarah.chen@microsoft.com> - Microsoft FOSS Fund\nPia Mancini pia@opencollective.com - OSC Host\nAlex Rivera <arivera@github.com>`}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
              />

              {parsedPastedContacts.length > 0 && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Auto-parsed {parsedPastedContacts.length} Contact(s)
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {parsedPastedContacts.map((c, i) => (
                      <div
                        key={i}
                        className="text-xs bg-slate-900 p-2 rounded border border-slate-800/80 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-slate-200">{c.name}</span>{' '}
                          <span className="text-slate-400">({c.email})</span>
                        </div>
                        <span className="text-[10px] text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded">
                          {c.company}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Contact Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Chen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Email Address *</label>
                <input
                  type="email"
                  placeholder="sarah.chen@microsoft.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Company / Organization *</label>
                <input
                  type="text"
                  placeholder="Microsoft"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Program / Grant Name</label>
                <input
                  type="text"
                  placeholder="Microsoft FOSS Fund"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Priority (1-5)</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value) as Priority)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value={5}>Priority 5 (Highest)</option>
                  <option value={4}>Priority 4 (High)</option>
                  <option value={3}>Priority 3 (Medium)</option>
                  <option value={2}>Priority 2 (Low)</option>
                  <option value={1}>Priority 1 (Nurture)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Tag Category</label>
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value as Tag)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="corporate">Corporate</option>
                  <option value="fiscal-host">Fiscal Host</option>
                  <option value="employee-nominator">Employee Nominator</option>
                  <option value="local-sa">Local SA</option>
                  <option value="foundation">Foundation</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Custom Var: Language</label>
                <input
                  type="text"
                  placeholder="isiZulu / isiXhosa / English"
                  value={customLanguage}
                  onChange={(e) => setCustomLanguage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Custom Var: Tier</label>
                <input
                  type="text"
                  placeholder="Tier 1 Champion"
                  value={customTier}
                  onChange={(e) => setCustomTier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleExecuteImport}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Confirm & Import</span>
          </button>
        </div>
      </div>
    </div>
  );
};
