'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Layers, Loader2, Plus, RotateCw, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input, Label, Textarea } from '@/components/ui/primitives';
import { HelpPanel, PageHeader, StepList } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';

interface FlashcardRow {
  id: string;
  subjectSlug: string;
  topicTitle: string;
  front: string;
  back: string;
  hint?: string;
  source: string;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
}

export default function FlashcardsPage() {
  const { user, system } = useApp();
  const [cards, setCards] = useState<FlashcardRow[]>([]);
  const [dueCount, setDueCount] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [subjectSlug, setSubjectSlug] = useState('financial-accounting-reporting');
  const [topicTitle, setTopicTitle] = useState('');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [generating, setGenerating] = useState(false);

  const loadCards = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/flashcards');
    if (res.ok) {
      const d = await res.json();
      setCards(d.cards || []);
      setDueCount(d.dueCount || 0);
    }
  }, [user]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleRate = async (rating: 'easy' | 'medium' | 'difficult') => {
    const card = cards[currentIdx];
    if (!card) return;
    const res = await fetch(`/api/flashcards/${card.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating }),
    });
    if (res.ok) {
      const d = await res.json();
      toast.success(`Scheduled next review in ${d.card.intervalDays} day(s) (+8 XP).`);
      setFlipped(false);
      setCurrentIdx((i) => (i + 1 < cards.length ? i + 1 : 0));
      loadCards();
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in first.');
    const res = await fetch('/api/flashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'manual', subjectSlug, topicTitle: topicTitle || 'General', front, back }),
    });
    if (res.ok) {
      toast.success('Flashcard added!');
      setFront('');
      setBack('');
      loadCards();
    }
  };

  const handleGenerateAI = async () => {
    if (!user) return toast.error('Please sign in first.');
    setGenerating(true);
    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'ai', subjectSlug, topicTitle: topicTitle || 'Core Standards', count: 5 }),
      });
      const d = await res.json();
      if (!res.ok) return toast.error(d.error || 'AI generation failed.');
      toast.success(`Generated ${d.count} AI flashcards!`);
      loadCards();
    } finally {
      setGenerating(false);
    }
  };

  const handleFromMistakes = async () => {
    if (!user) return toast.error('Please sign in first.');
    const res = await fetch('/api/flashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'quiz_mistakes' }),
    });
    const d = await res.json();
    if (res.ok) {
      toast.success(d.count > 0 ? `Created ${d.count} cards from quiz mistakes!` : 'No new quiz mistakes found.');
      loadCards();
    }
  };

  const activeCard = cards[currentIdx];

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Flashcard Trainer"
          description="Flip cards, rate recall difficulty, and let the SM-2 algorithm schedule optimal reviews."
          icon={Layers}
          actions={
            <>
              <Badge variant="iris">{dueCount} due for review</Badge>
              <Button
                size="sm"
                onClick={() => {
                  setCurrentIdx(0);
                  setFlipped(false);
                }}
                disabled={cards.length === 0}
              >
                <GraduationCap className="h-4 w-4" /> Start Studying
              </Button>
              <Button size="sm" variant="outline" onClick={handleFromMistakes} disabled={!user}>
                Import Quiz Mistakes
              </Button>
            </>
          }
        />

        <HelpPanel title="How to study with flashcards">
          <StepList
            steps={[
              'Pick a subject and start a study session.',
              'Read the prompt, then flip the card to reveal the answer.',
              'Mark the card as known or review it again later.',
              'Finish the deck to complete your session.',
            ]}
          />
        </HelpPanel>

        {!user && <ConfigBanner kind="auth" />}

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Interactive Flip Deck */}
          <div className="lg:col-span-2 space-y-4">
            {!activeCard ? (
              <Card>
                <CardContent className="p-12 text-center text-xs text-muted-foreground">
                  <Layers className="h-8 w-8 mx-auto text-[#D1D5DB] mb-2" />
                  <p className="font-semibold text-[#1F2937]">Your flashcard deck is empty</p>
                  <p className="mt-1">Add cards manually, import quiz mistakes, or generate cards with AI.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div
                  className="perspective-1000 cursor-pointer"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <div
                    className={`relative h-72 w-full rounded-2xl transition-transform duration-500 preserve-3d ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front */}
                    <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-white p-6 shadow-elevated backface-hidden">
                      <div className="flex items-center justify-between">
                        <Badge>{activeCard.topicTitle}</Badge>
                        <span className="text-[11px] text-muted-foreground">
                          Card {currentIdx + 1} / {cards.length} · Click to flip
                        </span>
                      </div>
                      <div className="text-center text-base sm:text-lg font-semibold text-[#1F2937] leading-relaxed px-4">
                        {activeCard.front}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 text-xs text-gold-500 font-medium">
                        <RotateCw className="h-3.5 w-3.5" /> Tap card to reveal answer
                      </div>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-[#1F2937] text-white p-6 shadow-elevated backface-hidden rotate-y-180">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-white/15 text-white border-white/20">Answer</Badge>
                        <span className="text-[11px] text-[#D1D5DB]">Interval: {activeCard.intervalDays}d</span>
                      </div>
                      <div className="text-center text-sm sm:text-base leading-relaxed whitespace-pre-wrap px-4">
                        {activeCard.back}
                      </div>
                      <div className="text-center text-[11px] text-muted-foreground">Rate recall below to schedule next review</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50" onClick={() => handleRate('difficult')}>
                    Difficult (1d)
                  </Button>
                  <Button variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => handleRate('medium')}>
                    Medium (SM-2)
                  </Button>
                  <Button variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50" onClick={() => handleRate('easy')}>
                    Easy (Boost)
                  </Button>
                </div>
              </>
            )}

            {/* List */}
            {cards.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-sm">All Cards ({cards.length})</CardTitle></CardHeader>
                <CardContent className="space-y-2 max-h-60 overflow-y-auto">
                  {cards.map((c, idx) => (
                    <div
                      key={c.id}
                      className={`flex items-center justify-between rounded-lg border p-2.5 text-xs cursor-pointer ${
                        idx === currentIdx ? 'border-gold-400 bg-gold-50/40' : 'border-border'
                      }`}
                      onClick={() => {
                        setCurrentIdx(idx);
                        setFlipped(false);
                      }}
                    >
                      <span className="truncate font-medium text-[#1F2937]">{c.front}</span>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await fetch(`/api/flashcards/${c.id}/review`, { method: 'DELETE' });
                          loadCards();
                        }}
                        className="ml-2 text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Create / AI Generate Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add or Generate Cards</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddManual} className="space-y-3">
                <div className="space-y-1">
                  <Label>Subject</Label>
                  <select
                    value={subjectSlug}
                    onChange={(e) => setSubjectSlug(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-border bg-white px-2 text-xs"
                  >
                    {SEED_SUBJECTS.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Topic</Label>
                  <Input placeholder="e.g. PAS 16 Depreciation" value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Front (Question / Term)</Label>
                  <Textarea rows={2} required value={front} onChange={(e) => setFront(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Back (Answer / Rule)</Label>
                  <Textarea rows={3} required value={back} onChange={(e) => setBack(e.target.value)} />
                </div>
                <Button type="submit" className="w-full" disabled={!user}>
                  <Plus className="h-4 w-4" /> Save Card
                </Button>
              </form>

              <div className="border-t border-border pt-3">
                <Button variant="iris" className="w-full" onClick={handleGenerateAI} disabled={generating || !user}>
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Generate 5 with AI {system.aiConfigured ? '' : '(Key Needed)'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
