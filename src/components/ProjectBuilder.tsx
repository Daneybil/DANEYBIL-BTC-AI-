import React, { useState } from 'react';
import { ProjectModel, ProjectFile } from '../types';
import { 
  FolderGit2, 
  Download, 
  Copy, 
  Check, 
  FileCode, 
  ArrowRight, 
  Cpu, 
  Play, 
  Sparkles,
  RefreshCw,
  Code2
} from 'lucide-react';
import JSZip from 'jszip';

interface ProjectBuilderProps {
  activeProject: ProjectModel | null;
  onSendMessage: (text: string, voiceInput?: boolean) => void;
  isGenerating: boolean;
}

export default function ProjectBuilder({
  activeProject,
  onSendMessage,
  isGenerating
}: ProjectBuilderProps) {
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  if (!activeProject) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-6 text-slate-500 select-none text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 mb-6 shadow-md shadow-blue-500/5">
          <FolderGit2 className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-lg font-black text-slate-900 font-sans tracking-tight uppercase">
          Dynamic Dev Workspace
        </h2>
        <p className="text-sm text-slate-500 max-w-sm mt-2 leading-relaxed font-sans">
          Ask <span className="text-blue-600 font-bold font-sans">DANEYBIL BTC AI</span> to build an application, a website, a SaaS, or write a smart contract to populate this workspace.
        </p>

        {/* Suggestion Quick Builder */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl w-full">
          <button
            onClick={() => onSendMessage("Project Mode: Build a complete full-stack web application for a decentralized crypto swap interface. Include the server, the client, tailwind css, and simple routing.", false)}
            className="p-4 bg-slate-50 hover:bg-blue-50/50 border border-slate-200/80 hover:border-blue-500/20 rounded-xl transition-all flex flex-col items-start gap-1.5 text-left"
          >
            <span className="text-blue-600 text-[10px] font-mono font-bold uppercase tracking-wider">Web Application</span>
            <span className="text-xs text-slate-800 font-bold">Decentralized DEX Swap Swap</span>
          </button>
          <button
            onClick={() => onSendMessage("Project Mode: Write a fully fledged Solidity smart contract project. Include the ERC721 NFT Smart Contract with mint functions, custom royalties, hardhat configs, and testing scripts.", false)}
            className="p-4 bg-slate-50 hover:bg-blue-50/50 border border-slate-200/80 hover:border-blue-500/20 rounded-xl transition-all flex flex-col items-start gap-1.5 text-left"
          >
            <span className="text-indigo-600 text-[10px] font-mono font-bold uppercase tracking-wider">Smart Contracts</span>
            <span className="text-xs text-slate-800 font-bold">ERC-721 royalties & hardhat</span>
          </button>
        </div>
      </div>
    );
  }

  const selectedFile = activeProject.files[selectedFileIndex] || activeProject.files[0];

  const handleCopyCode = () => {
    if (selectedFile) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadFile = () => {
    if (selectedFile) {
      const blob = new Blob([selectedFile.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = selectedFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // 📦 Compile whole project structures into a single .zip download client-side!
  const handleDownloadFullZip = async () => {
    const zip = new JSZip();
    
    // Add all files recursively in their exact relative paths!
    activeProject.files.forEach((file) => {
      zip.file(file.path, file.content);
    });

    try {
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeProject.name.toLowerCase().replace(/\s+/g, '_')}_code.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to compile project zip', e);
    }
  };

  const handleApplyUpdate = () => {
    if (customPrompt.trim() && !isGenerating) {
      onSendMessage(`In relation to project "${activeProject.name}", please update or implement the following: ${customPrompt.trim()}`, false);
      setCustomPrompt('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden text-slate-800">
      {/* Upper header */}
      <div className="h-16 border-b border-slate-200/80 px-6 flex items-center justify-between bg-white shadow-sm z-10">
        <div className="flex items-center gap-3">
          <FolderGit2 className="w-5 h-5 text-blue-600" />
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold text-blue-600 uppercase bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
              PROJECT WORKSPACE
            </span>
            <h2 className="text-sm font-bold text-slate-900 font-sans">{activeProject.name}</h2>
          </div>
        </div>

        <button
          onClick={handleDownloadFullZip}
          className="px-4.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/10 shrink-0"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          Download Full ZIP
        </button>
      </div>

      {/* Main Workspace split panel */}
      <div className="flex-1 flex min-h-0 overflow-hidden bg-[#f8fafc]">
        {/* Left side: Project tree explorer */}
        <div className="w-64 border-r border-slate-200/80 bg-white flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">File Directory</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-none">
            {activeProject.files.map((file, idx) => {
              const isSelected = idx === selectedFileIndex;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-mono transition-all text-left truncate ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-100/60'
                      : 'hover:bg-slate-50 text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                  <div className="truncate flex flex-col">
                    <span className="truncate font-sans font-semibold">{file.name}</span>
                    <span className="text-[9px] text-slate-400 truncate">{file.path}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right side: Interactive Code view */}
        <div className="flex-1 flex flex-col bg-[#0c1017] min-w-0">
          {/* Code Headbar */}
          <div className="px-5 py-2.5 bg-[#121824] border-b border-[#1c2536] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono">
              <Code2 className="w-4 h-4 text-blue-400" />
              <span className="text-slate-200 font-bold">{selectedFile?.path || 'source'}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 uppercase text-[9px] bg-slate-800 px-1.5 py-0.5 rounded-md">{selectedFile?.language || 'typescript'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700/60 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-all font-sans"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownloadFile}
                className="px-3 py-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700/60 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-all font-sans"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* IDE editor box */}
          <div className="flex-1 overflow-auto p-6 font-mono text-xs text-slate-200 leading-relaxed bg-[#0c1017]">
            <pre className="select-text whitespace-pre bg-transparent">{selectedFile?.content || '// No file contents'}</pre>
          </div>
        </div>
      </div>

      {/* Interactive prompt bar directly targeted to the active project updates */}
      <div className="p-4 bg-white border-t border-slate-200/80 flex gap-3 items-center">
        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
          <Sparkles className="w-4 h-4 animate-pulse" />
        </div>
        <input
          type="text"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder={`Instruct DANEYBIL BTC AI to modify, expand, or add a feature to '${activeProject.name}'...`}
          className="flex-1 bg-slate-50 text-xs font-sans text-slate-800 p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleApplyUpdate();
          }}
        />
        <button
          onClick={handleApplyUpdate}
          disabled={isGenerating || !customPrompt.trim()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-40 shrink-0 shadow-sm"
        >
          <span>Apply Update</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
