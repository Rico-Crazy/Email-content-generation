'use client';

import { useState, useRef } from 'react';

interface Progress {
  current: number;
  total: number;
  email: string;
}

const PHASE_OPTIONS = [
  { value: 1, label: 'Phase 1 - Ice Breaker', description: 'Build trust and brand awareness' },
  { value: 2, label: 'Phase 2 - Engagement', description: 'Drive website traffic' },
  { value: 3, label: 'Phase 3 - Conversion', description: 'Get reply or first order' },
  { value: 4, label: 'Phase 4 - Final Push', description: 'Last follow-up, maximize conversion' },
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setSuccess(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError(null);
      setSuccess(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);
    setProgress(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('phase', phase.toString());

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Generation failed');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'start') {
              setProgress({ current: 0, total: data.total, email: '' });
            } else if (data.type === 'progress') {
              setProgress({
                current: data.current,
                total: data.total,
                email: data.email
              });
            } else if (data.type === 'complete') {
              // Download the file from base64
              const byteCharacters = atob(data.file);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              });

              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = data.filename;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              window.URL.revokeObjectURL(url);

              setSuccess(true);
              setFile(null);
              setProgress(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setProgress(null);
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = progress ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          MidasToy Email Generator
        </h1>
        <p className="text-gray-600 text-lg">
          Upload your customer list and select a phase to generate personalized emails
        </p>
      </div>

      {/* Phase Selection */}
      <div className="mb-8 bg-white rounded-xl p-6 shadow-sm border">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
          <span className="bg-blue-100 text-blue-700 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-bold">1</span>
          Select Email Phase
        </h3>
        <div className="grid md:grid-cols-2 gap-3">
          {PHASE_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setPhase(option.value)}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                phase === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className={`font-medium ${phase === option.value ? 'text-blue-700' : 'text-gray-800'}`}>
                {option.label}
              </div>
              <div className="text-sm text-gray-500 mt-1">{option.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Upload Area */}
      <div className="mb-8">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
          <span className="bg-blue-100 text-blue-700 w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-bold">2</span>
          Upload Customer List
        </h3>
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
            file
              ? 'border-green-400 bg-green-50'
              : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
          />

          {file ? (
            <div>
              <div className="text-green-600 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-800">{file.name}</p>
              <p className="text-gray-500 mt-1">
                {(file.size / 1024).toFixed(1)} KB
              </p>
              <button
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="mt-4 text-red-500 hover:text-red-700 text-sm"
              >
                Remove file
              </button>
            </div>
          ) : (
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-700">
                Drop your file here or click to browse
              </p>
              <p className="text-gray-500 mt-2">
                Supports Excel (.xlsx, .xls) and CSV files
              </p>
            </label>
          )}
        </div>
      </div>

      {/* Download Template */}
      <div className="mb-8 flex justify-center">
        <a
          href="/api/template"
          download="midastoy_email_template.xlsx"
          className="inline-flex items-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all border border-gray-300"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download Template
        </a>
      </div>

      {/* File Format Info */}
      <div className="mb-8 bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold text-gray-800 mb-3">Required Columns:</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white p-3 rounded-lg border">
            <span className="font-medium text-blue-600">email</span>
            <p className="text-gray-500 mt-1">Customer email address</p>
          </div>
          <div className="bg-white p-3 rounded-lg border">
            <span className="font-medium text-blue-600">identity</span>
            <p className="text-gray-500 mt-1">
              customers | brick & mortar | online seller | side hustler
            </p>
          </div>
          <div className="bg-white p-3 rounded-lg border">
            <span className="font-medium text-blue-600">contact_name</span>
            <p className="text-gray-500 mt-1">Contact person name (optional)</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          <p className="font-medium">Error</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
          <p className="font-medium">Success!</p>
          <p className="text-sm mt-1">Your Phase {phase} emails have been generated and downloaded.</p>
        </div>
      )}

      {/* Progress Bar */}
      {loading && progress && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-blue-700">
              Generating Phase {phase} emails...
            </span>
            <span className="text-sm text-blue-600">
              {progress.current} / {progress.total} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {progress.email && (
            <p className="text-xs text-blue-500 mt-2 truncate">
              Processing: {progress.email}
            </p>
          )}
        </div>
      )}

      {/* Generate Button */}
      <div className="text-center">
        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
            !file || loading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </span>
          ) : (
            `Generate Phase ${phase} Emails`
          )}
        </button>
        <p className="text-gray-500 text-sm mt-3">
          This will generate 1 email per customer for Phase {phase}
        </p>
      </div>

      {/* Footer */}
      <footer className="mt-16 text-center text-gray-400 text-sm">
        <p>MidasToy Email Generator - Powered by AI</p>
        <p className="mt-1">midastoy.com</p>
      </footer>
    </main>
  );
}
