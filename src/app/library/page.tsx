'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  FolderOpen,
  FolderUp,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/app-shell';
import { useApp } from '@/components/app-provider';
import { ConfigBanner } from '@/components/status-banner';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@/components/ui/primitives';
import { HelpPanel, PageHeader } from '@/components/ui/kit';
import { SEED_SUBJECTS } from '@/data/subjects';
import { formatBytes } from '@/lib/utils';

interface MaterialRow {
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
  pageCount: number;
  chunkCount: number;
  embeddingsGenerated: boolean;
  ocrUsed: boolean;
  createdAt: string;
}

export default function LibraryPage() {
  const { user, system } = useApp();
  const [materials, setMaterials] = useState<MaterialRow[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [folderFilter, setFolderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loadingList, setLoadingList] = useState(false);

  // Upload form
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('financial-accounting-reporting');
  const [chapter, setChapter] = useState('');
  const [topic, setTopic] = useState('');
  const [semester, setSemester] = useState('1st Sem 2026-2027');
  const [folder, setFolder] = useState('General Reviewers');
  const [uploading, setUploading] = useState(false);

  const loadMaterials = useCallback(async () => {
    if (!user) return;
    setLoadingList(true);
    try {
      const qs = new URLSearchParams();
      if (subjectFilter !== 'all') qs.set('subject', subjectFilter);
      if (folderFilter !== 'all') qs.set('folder', folderFilter);
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/materials?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMaterials(data.materials || []);
        setFolders(data.folders || []);
      }
    } finally {
      setLoadingList(false);
    }
  }, [user, subjectFilter, folderFilter, search]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in first to upload private reviewers.');
      return;
    }
    if (!file) {
      toast.error('Select a PDF, DOCX, PPTX, TXT, JPG, or PNG file.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title || file.name.replace(/\.[^.]+$/, ''));
      fd.append('subjectSlug', subjectSlug);
      fd.append('chapter', chapter);
      fd.append('topic', topic);
      fd.append('semester', semester);
      fd.append('folder', folder);

      const res = await fetch('/api/materials', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Upload failed.');
        return;
      }
      toast.success(`Uploaded & processed "${data.material.title}" (${data.material.chunkCount} chunks).`);
      setFile(null);
      setTitle('');
      setChapter('');
      setTopic('');
      loadMaterials();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document and all extracted searchable chunks?')) return;
    const res = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Document deleted.');
      loadMaterials();
    }
  };

  const handleReprocess = async (id: string) => {
    toast.info('Reprocessing document...');
    const res = await fetch(`/api/materials/${id}/reprocess`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Reprocessed: ${data.material.chunkCount} chunks (${data.material.status}).`);
      loadMaterials();
    } else {
      toast.error(data.error || 'Reprocess failed.');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Reviewer Library"
          icon={FolderUp}
          description="Upload your PDF, DOCX, PPTX, TXT, or scanned image reviewers. Extracted chunks remain private to your account and power RAG citations in AI Tutor."
        />

        <HelpPanel title="Uploading your reviewers">
          <p>
            Supported formats include PDF, DOCX/TXT, and images (JPG, PNG). Files are organized by subject and chapter, then become
            searchable AI study material for your Tutor and Solver sessions. Each upload shows a processing status while it is
            extracted and indexed.
          </p>
        </HelpPanel>

        {!user && <ConfigBanner kind="auth" />}
        {!system.aiConfigured && (
          <ConfigBanner
            kind="ai"
            message="Text extraction & keyword chunking work offline for PDF, DOCX, PPTX, and TXT. Configure OPENAI_API_KEY for vector embeddings and Vision OCR on scanned images."
          />
        )}

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Upload Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderUp className="h-4 w-4 text-gold-500" />
                Upload New Material
              </CardTitle>
              <CardDescription>Max {system.maxUploadSizeMB} MB · PDF, DOCX, PPTX, TXT, JPG, PNG</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="space-y-3">
                <div className="space-y-1">
                  <Label>Select File</Label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.pptx,.txt,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-gold-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-gold-600 hover:file:bg-gold-100"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Document Title</Label>
                  <Input placeholder="e.g. FAR Ch 3 Bank Rec Reviewer" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Subject</Label>
                  <select
                    value={subjectSlug}
                    onChange={(e) => setSubjectSlug(e.target.value)}
                    className="flex h-9.5 w-full rounded-lg border border-border bg-white px-2.5 text-xs text-[#1F2937]"
                  >
                    {SEED_SUBJECTS.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Chapter</Label>
                    <Input placeholder="Ch 3" value={chapter} onChange={(e) => setChapter(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Topic</Label>
                    <Input placeholder="Bank Rec" value={topic} onChange={(e) => setTopic(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Semester</Label>
                    <Input value={semester} onChange={(e) => setSemester(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Folder</Label>
                    <Input value={folder} onChange={(e) => setFolder(e.target.value)} />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={uploading || !user}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploading ? 'Extracting & Indexing...' : 'Upload & Process'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Documents List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">My Private Documents ({materials.length})</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-8.5 w-36 pl-8 text-xs"
                    />
                  </div>
                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs"
                  >
                    <option value="all">All Subjects</option>
                    {SEED_SUBJECTS.map((s) => (
                      <option key={s.slug} value={s.slug}>{s.shortTitle}</option>
                    ))}
                  </select>
                  <select
                    value={folderFilter}
                    onChange={(e) => setFolderFilter(e.target.value)}
                    className="h-8.5 rounded-lg border border-border bg-white px-2 text-xs"
                  >
                    <option value="all">All Folders</option>
                    {folders.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingList ? (
                <div className="py-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading library...
                </div>
              ) : materials.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-border rounded-xl p-6 text-xs text-muted-foreground">
                  <FolderOpen className="h-8 w-8 mx-auto text-[#D1D5DB] mb-2" />
                  <p className="font-medium text-[#1F2937]">No documents uploaded yet</p>
                  <p className="mt-1">Upload lecture slides, reviewers, or notes to unlock cited AI answers.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {materials.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/80 p-3.5 hover:border-gold-200 transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F9FAFB] text-[#374151] font-mono text-[10px] font-bold uppercase">
                          {m.fileExtension}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/library/${m.id}`}
                            className="text-sm font-semibold text-[#1F2937] hover:text-gold-500 truncate block"
                          >
                            {m.title}
                          </Link>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-muted-foreground">
                            <span>{formatBytes(m.fileSizeBytes)}</span>
                            <span>·</span>
                            <span>{m.pageCount} pg</span>
                            <span>·</span>
                            <span>{m.chunkCount} chunks</span>
                            <span>·</span>
                            <span>{m.folder}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            <Badge variant={m.status === 'ready' ? 'success' : m.status === 'ocr_pending' ? 'warning' : 'danger'}>
                              {m.status}
                            </Badge>
                            {m.embeddingsGenerated && <Badge variant="iris">Embedded</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/library/${m.id}`}>
                            <FileText className="h-3.5 w-3.5" /> View
                          </Link>
                        </Button>
                        <Button size="icon" variant="ghost" title="Reprocess" onClick={() => handleReprocess(m.id)}>
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" title="Delete" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(m.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
