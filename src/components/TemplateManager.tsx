import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Template, TemplateCategory, TemplateTone } from '../types';
import {
  FileText,
  Plus,
  Sparkles,
  Trash2,
  Check,
} from 'lucide-react';
import { SMOOTH_EASE } from './MotionPrimitives';

interface TemplateManagerProps {
  templates: Template[];
  onSaveTemplate: (template: Template) => void;
  onDeleteTemplate: (templateId: string) => void;
}

export const TemplateManager: React.FC<TemplateManagerProps> = ({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    templates.length > 0 ? templates[0].id : ''
  );
  const [previewMode, setPreviewMode] = useState<'editor' | 'preview'>('editor');
  const [savedFlash, setSavedFlash] = useState(false);

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const [name, setName] = useState(activeTemplate?.name || '');
  const [subject, setSubject] = useState(activeTemplate?.subject_line || '');
  const [bodyText, setBodyText] = useState(activeTemplate?.body_text || '');
  const [bodyHtml, setBodyHtml] = useState(activeTemplate?.body_html || '');
  const [category, setCategory] = useState<TemplateCategory>(activeTemplate?.category || 'initial-outreach');
  const [tone, setTone] = useState<TemplateTone>(activeTemplate?.tone || 'warm');

  const handleSelectTemplate = (tpl: Template) => {
    setSelectedTemplateId(tpl.id);
    setName(tpl.name);
    setSubject(tpl.subject_line);
    setBodyText(tpl.body_text);
    setBodyHtml(tpl.body_html);
    setCategory(tpl.category);
    setTone(tpl.tone);
  };

  const handleInsertVariable = (varName: string) => {
    setBodyText((prev) => prev + ` ${varName}`);
    setBodyHtml((prev) => prev + ` ${varName}`);
  };

  const handleCreateNew = () => {
    const newId = `t_${Date.now()}`;
    const newTpl: Template = {
      id: newId,
      name: 'New Outreach Template',
      subject_line: 'Isikolo AI Partnership with {{company}}',
      body_text: 'Hi {{first_name}},\n\nReaching out regarding Isikolo AI...',
      body_html: '<p>Hi <strong>{{first_name}}</strong>,</p><p>Reaching out regarding Isikolo AI...</p>',
      category: 'initial-outreach',
      variables: ['{{first_name}}', '{{company}}', '{{program}}'],
      tone: 'warm',
    };
    onSaveTemplate(newTpl);
    handleSelectTemplate(newTpl);
  };

  const handleSaveChanges = () => {
    if (!activeTemplate) return;
    const updated: Template = {
      ...activeTemplate,
      name,
      subject_line: subject,
      body_text: bodyText,
      body_html: bodyHtml,
      category,
      tone,
    };
    onSaveTemplate(updated);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  };

  const handleDeleteCurrent = () => {
    if (!activeTemplate || templates.length <= 1) return;
    const next = templates.find((t) => t.id !== activeTemplate.id);
    onDeleteTemplate(activeTemplate.id);
    if (next) {
      handleSelectTemplate(next);
    }
  };

  const renderLivePreview = () => {
    let replaced = bodyHtml || bodyText;
    replaced = replaced
      .replace(/{{first_name}}/g, 'Sarah')
      .replace(/{{company}}/g, 'Microsoft')
      .replace(/{{program}}/g, 'Microsoft FOSS Fund')
      .replace(/{{days_since_sent}}/g, '3')
      .replace(/{{my_calendly_link}}/g, 'https://calendly.com/sponsor-jb3ai/15min')
      .replace(
        /{{custom_snippet}}/g,
        "We saw Microsoft's recent open-source AI grant announcement and believe Isikolo fits your vision."
      );

    return (
      <div className="bg-slate-950/85 border border-indigo-500/20 rounded-xl p-6 text-slate-100 font-sans space-y-4 shadow-[0_0_32px_-12px_rgba(99,102,241,0.28)]">
        <div className="border-b border-slate-800/80 pb-3">
          <div className="text-[11px] text-slate-400 mb-0.5">Subject Preview</div>
          <h3 className="font-bold text-sm text-indigo-300">
            {subject
              .replace(/{{first_name}}/g, 'Sarah')
              .replace(/{{company}}/g, 'Microsoft')
              .replace(/{{program}}/g, 'Microsoft FOSS Fund')}
          </h3>
        </div>
        <div
          className="prose prose-invert prose-sm text-slate-200 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: replaced }}
        />
      </div>
    );
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] bg-transparent text-slate-100 overflow-hidden w-full">
      {/* Left Templates Navigation List */}
      <div className="w-80 border-r border-slate-800/80 bg-slate-900/55 backdrop-blur-sm flex flex-col overflow-hidden shrink-0">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400 drop-shadow-[0_0_6px_rgba(129,140,248,0.6)]" />
            <h3 className="font-bold text-xs tracking-tight text-slate-100">
              Template Library
            </h3>
          </div>
          <button
            onClick={handleCreateNew}
            className="px-2.5 py-1.5 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.97]"
            title="Create New Template"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {templates.map((tpl) => {
            const isSelected = tpl.id === activeTemplate?.id;
            return (
              <div
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                  isSelected
                    ? 'bg-indigo-950/45 border-indigo-500/40 glow-indigo-sm'
                    : 'bg-transparent border-transparent hover:bg-slate-900/70 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="font-bold text-xs text-slate-100 truncate">{tpl.name}</h4>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {tpl.category}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate font-mono">{tpl.subject_line}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Template Editor & Preview */}
      {activeTemplate && (
        <div className="flex-1 flex flex-col bg-slate-950/40 overflow-y-auto">
          {/* Header Bar */}
          <div className="p-4 border-b border-slate-800/80 bg-slate-900/75 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="font-bold text-base bg-transparent border-b border-slate-700/80 text-white focus:outline-none focus:border-indigo-400 px-1 transition-colors"
              />
              <span className="text-[11px] font-medium text-indigo-300 whitespace-nowrap">
                · {tone}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Animated Editor / Live Preview Segmented Toggle */}
              <div className="flex bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs">
                {(['editor', 'preview'] as const).map((mode) => {
                  const isActive = previewMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setPreviewMode(mode)}
                      className={`relative px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="template-mode-pill"
                          transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                          className="absolute inset-0 rounded-md bg-gradient-to-b from-indigo-500 to-indigo-600 glow-indigo-sm"
                        />
                      )}
                      <span className="relative z-10">
                        {mode === 'editor' ? 'Editor' : 'Live Preview'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {templates.length > 1 && (
                <button
                  onClick={handleDeleteCurrent}
                  className="p-2 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  title="Delete Template"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={handleSaveChanges}
                className={`px-4 py-1.5 text-white rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer active:scale-[0.97] ${
                  savedFlash
                    ? 'bg-emerald-500 glow-emerald'
                    : 'bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 glow-emerald-sm hover:glow-emerald'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savedFlash ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Editor / Preview Body with Smooth Transition */}
          <div className="p-6 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              {previewMode === 'preview' ? (
                <motion.div
                  key="tpl-preview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                >
                  {renderLivePreview()}
                </motion.div>
              ) : (
                <motion.div
                  key="tpl-editor"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className="space-y-4"
                >
                  {/* Subject Line & Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-400 mb-1">
                        Subject Line (Supports Variables)
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200 input-glow transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as TemplateCategory)}
                        className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 input-glow cursor-pointer transition-all"
                      >
                        <option value="initial-outreach">Initial Outreach</option>
                        <option value="follow-up">Follow-Up</option>
                        <option value="reply-template">Reply Template</option>
                        <option value="pitch">Pitch / Event</option>
                      </select>
                    </div>
                  </div>

                  {/* Variable Injection Buttons */}
                  <div className="bg-slate-900/75 border border-slate-800/90 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2 text-xs text-slate-300 font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Quick Inject Variable</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        '{{first_name}}',
                        '{{company}}',
                        '{{program}}',
                        '{{days_since_sent}}',
                        '{{my_calendly_link}}',
                        '{{custom_snippet}}',
                      ].map((varName) => (
                        <button
                          key={varName}
                          onClick={() => handleInsertVariable(varName)}
                          className="px-2.5 py-1 bg-slate-950/90 hover:bg-indigo-950/60 text-indigo-300 border border-slate-800 hover:border-indigo-500/50 hover:shadow-[0_0_14px_-4px_rgba(99,102,241,0.45)] rounded-lg text-xs font-mono transition-all duration-200 cursor-pointer active:scale-[0.97]"
                        >
                          + {varName}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Plain Text & HTML Textarea */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Email Body Content (Markdown / Text / HTML)
                    </label>
                    <textarea
                      rows={12}
                      value={bodyText}
                      onChange={(e) => {
                        setBodyText(e.target.value);
                        setBodyHtml(
                          e.target.value
                            .replace(/\n\n/g, '</p><p>')
                            .replace(/\n/g, '<br>')
                        );
                      }}
                      className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 input-glow leading-relaxed transition-all"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};
