'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BookOpen, Bot, FileText, Loader2, MessageSquarePlus, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, Input } from '@/components/ui/primitives';
import { HelpPanel, PageHeader, StepList } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';

interface Citation {
  label: string;
  pageNumber?: number;
  materialId?: string;
  excerpt?: string;
  sourceType: 'built_in' | 'uploaded';
}

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
}

interface ConversationSummary {
  id: string;
  title: string;
  tutorMode: string;
  language: string;
  sourceMode: string;
  messageCount: number;
  updatedAt: string;
}

const TUTOR_MODES = [
  { id: 'beginner', label: 'Beginner Mode' },
  { id: 'intermediate', label: 'Intermediate Mode' },
  { id: 'advanced', label: 'Advanced Mode' },
  { id: 'exam_prep', label: 'Exam Prep Mode' },
  { id: 'step_by_step', label: 'Step-by-Step Mode' },
] as const;

function TutorInner() {
  const { user, system } = useApp();
  const params = useSearchParams();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const [tutorMode, setTutorMode] = useState<'beginner' | 'intermediate' | 'advanced' | 'exam_prep' | 'step_by_step'>('intermediate');
  const [language, setLanguage] = useState<'en' | 'fil' | 'bilingual'>('bilingual');
  const [sourceMode, setSourceMode] = useState<'built_in' | 'my_materials' | 'combined'>(
    (params.get('source') as 'built_in' | 'my_materials' | 'combined') || 'combined'
  );
  const [subjectSlug, setSubjectSlug] = useState(params.get('subject') || 'all');
  const [materials, setMaterials] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState(params.get('materialId') || '');

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/ai/tutor');
    if (res.ok) {
      const d = await res.json();
      setConversations(d.conversations || []);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
    if (!user) return;
    fetch('/api/materials')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.materials && setMaterials(d.materials))
      .catch(() => {});
  }, [user, loadHistory]);

  const openConversation = async (id: string) => {
    const res = await fetch(`/api/ai/tutor/${id}`);
    if (res.ok) {
      const d = await res.json();
      setActiveId(id);
      setMessages(d.conversation.messages || []);
      setTutorMode(d.conversation.tutorMode || 'intermediate');
      setLanguage(d.conversation.language || 'bilingual');
      setSourceMode(d.conversation.sourceMode || 'combined');
    }
  };

  const deleteConversation = async (id: string) => {
    const res = await fetch(`/api/ai/tutor/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
      loadHistory();
    }
  };

  const handleSend = async (e?: React.FormEvent, preset?: string) => {
    e?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text) return;
    if (!user) {
      toast.error('Please sign in to chat with the AI Personal Tutor.');
      return;
    }

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setSending(true);
    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeId || undefined,
          message: text,
          tutorMode,
          language,
          sourceMode,
          subjectSlug: subjectSlug !== 'all' ? subjectSlug : undefined,
          materialIds: selectedMaterialId ? [selectedMaterialId] : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'AI Tutor error.');
        setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${data.error || 'Unable to generate response.'}` }]);
        return;
      }
      if (data.conversationId) setActiveId(data.conversationId);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply, citations: data.citations || [] }]);
      loadHistory();
    } finally {
      setSending(false);
    }
  };

  const starterPrompts = [
    'Explain Bank Reconciliation deposits in transit vs. outstanding checks in English and Filipino.',
    'Why is LIFO prohibited under PAS 2? Give a simple example.',
    'Summarize key VAT changes under the EOPT Act (RA 11976).',
    'Give me 3 practice questions on Straight-Line vs. Double-Declining Balance depreciation.',
  ];

  return (
    <AppShell>
      <div className="space-y-4 animate-fade-in">
        <PageHeader
          title="AI Personal Tutor"
          icon={Bot}
          description="Ask accounting questions, get step-by-step explanations, and study sourced from your own uploaded reviewers."
          actions={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setActiveId(null);
                setMessages([]);
              }}
            >
              <MessageSquarePlus className="h-4 w-4" /> New Chat
            </Button>
          }
        />

        <HelpPanel title="How to use the AI Tutor">
          <StepList
            steps={[
              'Type your accounting question in the chat box below.',
              'Choose a mode (Beginner or Advanced) and a language (English, Filipino, or Bilingual).',
              'Optionally pick a source or subject so answers use your uploaded reviewers.',
              'Ask follow-up questions any time to get step-by-step explanations.',
            ]}
          />
        </HelpPanel>

        {!user && <ConfigBanner kind="auth" />}
        {!system.aiConfigured && <ConfigBanner kind="ai" />}

        <div className="grid gap-4 lg:grid-cols-4">
          {/* Left History Panel */}
          <Card className="p-3 lg:col-span-1 flex flex-col max-h-[680px]">
            <div className="text-xs font-semibold text-[#1F2937] px-1.5 pb-2 border-b border-border">
              Chat History ({conversations.length})
            </div>
            <div className="flex-1 overflow-y-auto pt-2 space-y-1">
              {conversations.length === 0 ? (
                <div className="p-3 text-[11px] text-muted-foreground">Previous tutoring sessions appear here.</div>
              ) : (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs cursor-pointer transition-colors ${
                      activeId === c.id ? 'bg-gold-50 text-gold-700 font-medium' : 'hover:bg-gold-50 text-foreground'
                    }`}
                    onClick={() => openConversation(c.id)}
                  >
                    <span className="truncate">{c.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Main Chat Workspace */}
          <Card className="lg:col-span-3 flex flex-col h-[680px]">
            {/* Mode & Source Controls */}
            <div className="border-b border-border/80 p-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4 bg-gold-50/70 rounded-t-xl">
              <select
                value={tutorMode}
                onChange={(e) => setTutorMode(e.target.value as typeof tutorMode)}
                className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs text-[#1F2937]"
                title="Tutoring Mode"
              >
                {TUTOR_MODES.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as typeof language)}
                className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs text-[#1F2937]"
                title="Language"
              >
                <option value="bilingual">English + Filipino</option>
                <option value="en">English Only</option>
                <option value="fil">Filipino / Taglish</option>
              </select>
              <select
                value={sourceMode}
                onChange={(e) => setSourceMode(e.target.value as typeof sourceMode)}
                className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs text-[#1F2937]"
                title="Knowledge Source"
              >
                <option value="combined">Combined Knowledge</option>
                <option value="built_in">Built-in Knowledge</option>
                <option value="my_materials">Use My Materials</option>
              </select>
              <select
                value={subjectSlug}
                onChange={(e) => setSubjectSlug(e.target.value)}
                className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs text-[#1F2937]"
                title="Subject Focus"
              >
                <option value="all">All Subjects</option>
                {SEED_SUBJECTS.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.shortTitle}</option>
                ))}
              </select>
              {sourceMode !== 'built_in' && materials.length > 0 && (
                <select
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                  className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs text-[#1F2937] sm:col-span-2 xl:col-span-4"
                >
                  <option value="">All My Uploaded Materials (auto-retrieve)</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>Focus on: {m.title}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center max-w-xl mx-auto space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-50 text-gold-500">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-[#1F2937]">Ask your Accountancy Professor</h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Get clear step-by-step explanations, misconceptions flagged, examples, and citations to PFRS/PAS or your uploaded reviewer pages.
                    </p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 w-full">
                    {starterPrompts.map((p) => (
                      <button
                        key={p}
                        onClick={() => handleSend(undefined, p)}
                        className="rounded-xl border border-border bg-white p-3 text-left text-xs text-[#1F2937] hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-gold-500 text-white shadow-sm'
                          : 'bg-gold-50 text-[#1F2937] border border-border/70'
                      }`}
                    >
                      {m.content}
                      {m.citations && m.citations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-border/80 flex flex-wrap gap-1.5">
                          {m.citations.map((c, ci) => (
                            <Badge key={ci} variant={c.sourceType === 'uploaded' ? 'iris' : 'default'}>
                              {c.sourceType === 'uploaded' ? <FileText className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                              {c.label}
                              {c.pageNumber ? `, p. ${c.pageNumber}` : ''}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {sending && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-gold-500" />
                  Retrieving sources & drafting explanation...
                </div>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="border-t border-border p-3 flex gap-2 bg-white rounded-b-xl">
              <Input
                placeholder="Ask a question about PFRS, tax rules, journal entries, or your uploaded PDF..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={sending}
              />
              <Button type="submit" disabled={sending || !input.trim()}>
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

export default function TutorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fc]" />}>
      <TutorInner />
    </Suspense>
  );
}
