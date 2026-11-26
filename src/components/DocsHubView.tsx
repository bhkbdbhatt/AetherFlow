import React, { useState, useEffect } from 'react';
import { ProjectDocument } from '../types';
import { INITIAL_DOCUMENTS } from '../data/initialDocs';
import { db } from '../lib/firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { FileText, BookOpen, Copy, Check, RefreshCw } from 'lucide-react';

export const DocsHubView: React.FC = () => {
  const [documents, setDocuments] = useState<ProjectDocument[]>(INITIAL_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState<string>('prd');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'documents'));
        if (snapshot.empty) {
          // Seed initial documents into Firestore
          for (const docItem of INITIAL_DOCUMENTS) {
            await setDoc(doc(db, 'documents', docItem.id), docItem);
          }
          setDocuments(INITIAL_DOCUMENTS);
        } else {
          const fetched = snapshot.docs.map(d => d.data() as ProjectDocument);
          setDocuments(fetched);
        }
      } catch (err) {
        console.error('Error loading documents from Firestore:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const currentDoc = documents.find(d => d.id === selectedDocId) || documents[0];

  const handleCopy = () => {
    if (!currentDoc) return;
    navigator.clipboard.writeText(currentDoc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-medium text-indigo-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Documentation Hub & Specifications</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Project Requirements & Architecture Docs</h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Live project documentation rendered from Markdown synchronized with Firestore.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Side Navigation */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 h-fit">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">
            Documents Hub
          </div>
          <div className="space-y-1">
            {documents.map((docItem) => (
              <button
                key={docItem.id}
                onClick={() => setSelectedDocId(docItem.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                  selectedDocId === docItem.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <div className="truncate">
                  <p className="font-semibold">{docItem.title}</p>
                  <p className="text-[10px] opacity-70 font-mono">{docItem.filename}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Document Viewer */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">{currentDoc.title}</h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{currentDoc.filename}</p>
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Markdown' : 'Copy Markdown'}</span>
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 font-mono text-xs text-slate-300 overflow-y-auto max-h-[600px] whitespace-pre-wrap leading-relaxed select-text">
            {currentDoc.content}
          </div>
        </div>
      </div>
    </div>
  );
};
