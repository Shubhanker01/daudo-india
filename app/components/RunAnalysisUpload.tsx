'use client';

import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Activity, ArrowRight, FileImage, FileText, Sparkles, Upload, X } from 'lucide-react';
import { SIGN_IN_REQUIRED_MESSAGE } from '../lib/supabase/auth-message';

const ALLOWED_FILE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 12;

interface RunClassification {
  category: string;
  isRunningRelated: boolean;
}

type ClassificationPollResponse =
  | { status: 'processing' }
  | { status: 'completed'; classification: RunClassification };

type ExtractionPollResponse =
  | { status: 'processing' }
  | { status: 'completed'; metrics: Record<string, unknown> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isClassificationPollResponse(value: unknown): value is ClassificationPollResponse {
  if (!isRecord(value)) return false;
  if (value.status === 'processing') return true;
  if (value.status !== 'completed' || !isRecord(value.classification)) return false;
  return (
    typeof value.classification.category === 'string' &&
    typeof value.classification.isRunningRelated === 'boolean'
  );
}

function isExtractionPollResponse(value: unknown): value is ExtractionPollResponse {
  if (!isRecord(value)) return false;
  if (value.status === 'processing') return true;
  return value.status === 'completed' && isRecord(value.metrics);
}

async function requestPostRunAnalysis(
  metrics: Record<string, unknown>,
  onChunk: (chunk: string) => void
) {
  const response = await fetch('/api/run-analysis/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metrics }),
  });
  if (!response.ok) {
    throw new Error(
      response.status === 401 ? SIGN_IN_REQUIRED_MESSAGE : 'Post-run analysis failed.'
    );
  }
  if (!response.headers.get('content-type')?.includes('text/event-stream') || !response.body) {
    throw new Error('Post-run analysis stream was unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let hasText = false;
  let isFinished = false;

  const processEvent = (event: string) => {
    const data = event
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
      .join('\n')
      .trim();

    if (!data) return;
    if (data === '[DONE]') {
      isFinished = true;
      return;
    }

    let payload: unknown;
    try {
      payload = JSON.parse(data);
    } catch {
      throw new Error('Post-run analysis stream was invalid.');
    }

    if (!isRecord(payload) || !Array.isArray(payload.choices)) return;
    const choice = payload.choices[0];
    const delta = isRecord(choice) && isRecord(choice.delta) ? choice.delta : null;
    if (delta && typeof delta.content === 'string' && delta.content) {
      hasText = true;
      onChunk(delta.content);
    }
  };

  try {
    while (!isFinished) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? '';

      for (const event of events) {
        processEvent(event);
        if (isFinished) break;
      }

      if (done) {
        if (buffer.trim()) processEvent(buffer);
        break;
      }
    }

    if (isFinished) await reader.cancel();
    if (!hasText) throw new Error('Post-run analysis was empty.');
  } finally {
    reader.releaseLock();
  }
}

function isSupportedFile(file: File) {
  return ALLOWED_FILE_TYPES.has(file.type);
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function RunAnalysisUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [classification, setClassification] = useState<RunClassification | null>(null);
  const [extractJobId, setExtractJobId] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<Record<string, unknown> | null>(null);
  const [postRunAnalysis, setPostRunAnalysis] = useState<string | null>(null);
  const [isStreamingAnalysis, setIsStreamingAnalysis] = useState(false);

  const selectFile = (file: File | undefined) => {
    if (isSubmitting) return;
    setError(null);
    setNotice(null);
    if (!file) return;

    if (!isSupportedFile(file)) {
      setSelectedFile(null);
      setJobId(null);
      setClassification(null);
      setExtractJobId(null);
      setMetrics(null);
      setPostRunAnalysis(null);
      setError('Choose an image or PDF file to continue.');
      return;
    }

    setSelectedFile(file);
    setJobId(null);
    setClassification(null);
    setExtractJobId(null);
    setMetrics(null);
    setPostRunAnalysis(null);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setNotice(null);
    if (!selectedFile) {
      setError('Choose an image or PDF file to continue.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (metrics) {
        setNotice('Generating your post-run analysis...');
        setPostRunAnalysis('');
        setIsStreamingAnalysis(true);
        await requestPostRunAnalysis(metrics, (chunk) => {
          setPostRunAnalysis((current) => `${current ?? ''}${chunk}`);
        });
        setNotice(null);
        return;
      }

      let activeJobId = jobId;
      let activeClassification = classification;
      if (!activeClassification) {
        if (!activeJobId) {
          const formData = new FormData();
          formData.append('file', selectedFile);
          const classifyResponse = await fetch('/api/run-analysis/classify', {
            method: 'POST',
            body: formData,
          });

          if (!classifyResponse.ok) {
            throw new Error(
              classifyResponse.status === 401
                ? SIGN_IN_REQUIRED_MESSAGE
                : 'Classification request failed.'
            );
          }
          const submission: unknown = await classifyResponse.json();
          if (
            !isRecord(submission) ||
            typeof submission.job_id !== 'string' ||
            !submission.job_id.trim()
          ) {
            throw new Error('Classification job was not created.');
          }

          activeJobId = submission.job_id.trim();
          setJobId(activeJobId);
        }

        if (!activeJobId) throw new Error('Classification job was not created.');

        for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
          setNotice('Checking whether this file is running-related...');
          const resultResponse = await fetch(
            `/api/run-analysis/result?job_id=${encodeURIComponent(activeJobId)}`,
            { cache: 'no-store' }
          );

          if (!resultResponse.ok) {
            throw new Error(
              resultResponse.status === 401
                ? SIGN_IN_REQUIRED_MESSAGE
                : 'Run classification failed.'
            );
          }
          const result: unknown = await resultResponse.json();
          if (!isClassificationPollResponse(result)) {
            throw new Error('Run classification response was invalid.');
          }

          if (result.status === 'completed') {
            activeClassification = result.classification;
            setClassification(activeClassification);
            break;
          }

          if (attempt < MAX_POLL_ATTEMPTS - 1) {
            await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
          }
        }

        if (!activeClassification) {
          setNotice('Classification is taking longer than expected. Select Check analysis to try again.');
          return;
        }
      }

      if (!activeClassification.isRunningRelated) {
        setNotice('This file does not appear to be running-related, so no metrics were extracted.');
        return;
      }

      let activeExtractJobId = extractJobId;
      if (!activeExtractJobId) {
        setNotice('Starting run metric extraction...');
        const extractionForm = new FormData();
        extractionForm.append('file', selectedFile);
        const extractionResponse = await fetch('/api/run-analysis/extract', {
          method: 'POST',
          body: extractionForm,
        });

        if (!extractionResponse.ok) {
          throw new Error(
            extractionResponse.status === 401
              ? SIGN_IN_REQUIRED_MESSAGE
              : 'Metric extraction could not be started.'
          );
        }
        const extraction: unknown = await extractionResponse.json();
        if (
          !isRecord(extraction) ||
          typeof extraction.job_id !== 'string' ||
          !extraction.job_id.trim()
        ) {
          throw new Error('Metric extraction job was not created.');
        }

        activeExtractJobId = extraction.job_id.trim();
        setExtractJobId(activeExtractJobId);
      }

      if (!activeExtractJobId) throw new Error('Metric extraction job was not created.');

      for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
        setNotice('Extracting run metrics...');
        const extractionResponse = await fetch(
          `/api/run-analysis/extract?job_id=${encodeURIComponent(activeExtractJobId)}`,
          { cache: 'no-store' }
        );

        if (!extractionResponse.ok) {
          throw new Error(
            extractionResponse.status === 401
              ? SIGN_IN_REQUIRED_MESSAGE
              : 'Metric extraction failed.'
          );
        }
        const extraction: unknown = await extractionResponse.json();
        if (!isExtractionPollResponse(extraction)) {
          throw new Error('Metric extraction response was invalid.');
        }

        if (extraction.status === 'completed') {
          setMetrics(extraction.metrics);
          setNotice('Generating your post-run analysis...');
          setPostRunAnalysis('');
          setIsStreamingAnalysis(true);
          await requestPostRunAnalysis(extraction.metrics, (chunk) => {
            setPostRunAnalysis((current) => `${current ?? ''}${chunk}`);
          });
          setNotice(null);
          return;
        }

        if (attempt < MAX_POLL_ATTEMPTS - 1) {
          await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        }
      }

      setNotice('Metric extraction is taking longer than expected. Select Check metrics to try again.');
    } catch (error) {
      setNotice(null);
      setPostRunAnalysis(null);
      setError(
        error instanceof Error && error.message === SIGN_IN_REQUIRED_MESSAGE
          ? error.message
          : 'We could not analyze your file. Please try again.'
      );
    } finally {
      setIsStreamingAnalysis(false);
      setIsSubmitting(false);
    }
  };

  const removeFile = () => {
    if (isSubmitting) return;
    setSelectedFile(null);
    setError(null);
    setNotice(null);
    setJobId(null);
    setClassification(null);
    setExtractJobId(null);
    setMetrics(null);
    setPostRunAnalysis(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <section className="border-b border-slate-800/80 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-orange-400 uppercase">
            <Activity className="h-4 w-4" />
            Post-run insights
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Run analysis</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Add a screenshot or PDF of your run to get a closer look at your workout.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-950/75 p-5 shadow-xl shadow-black/10 sm:p-7"
          >
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-white">Upload your run</h2>
              <p className="mt-1 text-sm text-slate-400">
                Choose one image or PDF file from your device.
              </p>
            </div>

            <label
              htmlFor="run-analysis-file"
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center transition ${
                isDragging
                  ? 'border-orange-400 bg-orange-500/10'
                  : 'border-slate-700 bg-slate-900/60 hover:border-orange-400/70 hover:bg-slate-900'
              }`}
            >
              <input
                ref={fileInputRef}
                id="run-analysis-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
                className="sr-only"
                disabled={isSubmitting}
                onChange={(event) => {
                  selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = '';
                }}
              />
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400">
                <Upload className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-slate-100">
                Drop your file here or <span className="text-orange-400">browse</span>
              </span>
              <span className="mt-2 text-xs text-slate-400">
                Images or PDF - one file at a time
              </span>
              <span className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <FileImage className="h-4 w-4" />
                <FileText className="h-4 w-4" />
                JPG, PNG, WEBP, PDF
              </span>
            </label>

            {selectedFile && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                {selectedFile.type === 'application/pdf' ||
                selectedFile.name.toLowerCase().endsWith('.pdf') ? (
                  <FileText className="h-5 w-5 shrink-0 text-orange-400" />
                ) : (
                  <FileImage className="h-5 w-5 shrink-0 text-orange-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-100">{selectedFile.name}</p>
                  <p className="text-xs text-slate-400">{formatFileSize(selectedFile.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  disabled={isSubmitting}
                  aria-label={`Remove ${selectedFile.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-400">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="mt-3 text-sm text-orange-300">
                {notice}
              </p>
            )}
            {classification && (
              <div
                role="status"
                className={`mt-4 rounded-xl border p-4 ${
                  classification.isRunningRelated
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-700 bg-slate-900/70 text-slate-200'
                }`}
              >
                <p className="font-semibold">
                  {classification.isRunningRelated
                    ? 'This upload is running-related.'
                    : 'This upload does not appear to be running-related.'}
                </p>
                <p className="mt-1 text-xs capitalize opacity-80">
                  Classified as {classification.category.replace(/_/g, ' ')}
                </p>
              </div>
            )}
            {postRunAnalysis !== null && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-100">
                  Post-run analysis
                </h3>
                <p
                  className="whitespace-pre-line text-sm leading-relaxed text-slate-300"
                  aria-live="polite"
                >
                  {postRunAnalysis}
                  {isStreamingAnalysis && (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-4 w-0.5 animate-pulse bg-orange-400 align-middle"
                    />
                  )}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-slate-500">
                Accepted files: JPG, PNG, WEBP, and PDF.
              </p>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  postRunAnalysis !== null ||
                  Boolean(classification && !classification.isRunningRelated)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Analyzing...'
                  : postRunAnalysis !== null
                    ? 'Analysis complete'
                    : metrics
                      ? 'Generate analysis'
                      : extractJobId
                        ? 'Check metrics'
                        : jobId
                          ? 'Check analysis'
                          : 'Analyze run'}
                {!isSubmitting && !postRunAnalysis && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>

          <aside className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-7">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-500/30 bg-orange-500/10 text-orange-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-lg font-semibold text-white">Make every run count</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Your post-run analysis will help turn workout data into clear, useful takeaways.
            </p>
            <ul className="mt-6 space-y-4 text-sm text-slate-300">
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs text-orange-400">
                  1
                </span>
                Add a screenshot or PDF of your run.
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs text-orange-400">
                  2
                </span>
                Get a simple overview of your workout.
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs text-orange-400">
                  3
                </span>
                Use your insights to plan the next run.
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
