'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Bot, Download, Loader2, RefreshCw, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import { formatBytes } from '@/lib/utils';

interface MaterialDetail {
  id: string;
  title: string;
  originalFilename: string;
  fileExtension: string;
  fileSizeBytes: number;
  subjectSlug: string;
  chapter?: string;
  topic?: string;
  semester?: string;
  folder: string;
  status: string;
  processingError?: string;
  extractedText: string;
  pageCount: number;
  chunkCount: number;
  embeddingsGenerated: boolean;
  ocrUsed: boolean;
}

interface ChunkRow {
  chunkIndex: number;
  pageNumber: number;
  content: string;
  tokenEstimate: number;
}

export default function MaterialDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [material, setMaterial] = useState<MaterialDetail | null>(null);
  const [chunks, setChunks] = useState<ChunkRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editTitle, setEditTitle] = useState('');
  const [editFolder, setEditFolder] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/materials/${id}`);
      if (res.ok) {
        const d = await res.json();
        setMaterial(d.material);
        setChunks(d.chunks || []);
        setEditTitle(d.material.title);
        setEditFolder(d.material.folder || '');
        setEditTopic(d.material.topic || '');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/materials/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle, folder: editFolder, topic: editTopic }),
      });
      if (res.ok) {
        toast.success('Document metadata updated.');
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReprocess = async () => {
    toast.info('Reprocessing document...');
    const res = await fetch(`/api/materials/${id}/reprocess`, { method: 'POST' });
    if (res.ok) {
      toast.success('Reprocessed successfully.');
      load();
    } else {
      toast.error('Reprocess failed.');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Permanently delete this document?')) return;
    const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Document deleted.');
      router.push('/library');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/library" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-[#1F2937]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Reviewer Library
          </Link>
          {material && (
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={`/api/materials/${id}/file`} target="_blank" rel="noreferrer">
                  <Download className="h-3.5 w-3.5" /> Download Original
                </a>
              </Button>
              <Button asChild size="sm">
                <Link href={`/tutor?materialId=${id}&source=my_materials`}>
                  <Bot className="h-3.5 w-3.5" /> Study with AI Tutor
                </Link>
              </Button>
              <Button size="sm" variant="outline" onClick={handleReprocess}>
                <RefreshCw className="h-3.5 w-3.5" /> Reprocess
              </Button>
              <Button size="sm" variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading document...
          </div>
        ) : !material ? (
          <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Document not found or access denied.</CardContent></Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Document Details</CardTitle>
                <CardDescription>{material.originalFilename}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={material.status === 'ready' ? 'success' : 'warning'}>{material.status}</Badge>
                  <Badge variant="muted">{material.fileExtension.toUpperCase()}</Badge>
                  <Badge variant="muted">{formatBytes(material.fileSizeBytes)}</Badge>
                  <Badge variant="muted">{material.pageCount} pages</Badge>
                  {material.embeddingsGenerated && <Badge variant="iris">Vector Embedded</Badge>}
                </div>
                {material.processingError && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                    {material.processingError}
                  </div>
                )}
                <div className="space-y-2.5 pt-2 border-t border-border">
                  <div className="space-y-1">
                    <Label>Rename Title</Label>
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Folder</Label>
                    <Input value={editFolder} onChange={(e) => setEditFolder(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Topic</Label>
                    <Input value={editTopic} onChange={(e) => setEditTopic(e.target.value)} />
                  </div>
                  <Button size="sm" onClick={handleSave} disabled={saving} className="w-full">
                    <Save className="h-3.5 w-3.5" /> Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Indexed Searchable Chunks ({chunks.length})</CardTitle>
                <CardDescription>Page-referenced excerpts retrieved by AI Tutor when &ldquo;Use My Materials&rdquo; is selected</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {chunks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    No text chunks extracted yet. If this is an image or scanned PDF, configure <code>OPENAI_API_KEY</code> and click Reprocess to run Vision OCR.
                  </div>
                ) : (
                  chunks.map((c) => (
                    <div key={c.chunkIndex} className="rounded-xl border border-border/80 bg-gold-50/50 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="font-semibold text-[#1F2937]">Chunk #{c.chunkIndex + 1} · Page {c.pageNumber}</span>
                        <span>~{c.tokenEstimate} tokens</span>
                      </div>
                      <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">{c.content}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
