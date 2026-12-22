import React, { useState } from 'react';
import { PromoKit } from '../types';
import { Rocket, Copy, Check, FileText, Share2, Twitter, Linkedin } from 'lucide-react';

interface GrowthPromoterViewProps {
  promoKit: PromoKit;
}

export const GrowthPromoterView: React.FC<GrowthPromoterViewProps> = ({ promoKit }) => {
  const [activeTab, setActiveTab] = useState<'github' | 'devto' | 'linkedin' | 'twitter'>('github');
  const [copied, setCopied] = useState(false);

  const getCurrentContent = () => {
    switch (activeTab) {
      case 'github':
        return promoKit.githubRelease;
      case 'devto':
        return promoKit.devtoArticle;
      case 'linkedin':
        return promoKit.linkedinPost;
      case 'twitter':
        return promoKit.twitterThread.join('\n\n--- thread break ---\n\n');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCurrentContent());
    setCopied(true);
  };
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  },[copied]);

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full text-xs font-medium text-rose-400">
            <Rocket className="w-3.5 h-3.5" />
            <span>Growth Promoter & Marketing Kit</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Multi-Channel Launch Asset Generator</h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Automatically generate GitHub release notes, DEV.to technical articles, LinkedIn announcements, and X threads from verified release notes.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
        {/* Channel Selection Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('github')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'github' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>GitHub Release Notes</span>
            </button>
            <button
              onClick={() => setActiveTab('devto')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'devto' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span>DEV.to Article</span>
            </button>
            <button
              onClick={() => setActiveTab('linkedin')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'linkedin' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn Announcement</span>
            </button>
            <button
              onClick={() => setActiveTab('twitter')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'twitter' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Twitter className="w-4 h-4" />
              <span>X / Twitter Thread</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Asset' : 'Copy Content'}</span>
          </button>
        </div>

        {/* Content Box */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 font-mono text-xs text-slate-300 overflow-y-auto max-h-[500px] whitespace-pre-wrap leading-relaxed select-text">
          {getCurrentContent()}
        </div>
      </div>
    </div>
  );
};
