'use client';

import { useRef, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useTripStore } from '@/store/trip.store';
import { importGpx, exportGpx } from '@/lib/gpx.api';

export function GpxControls() {
  const { currentTrip, setCurrentTrip } = useTripStore();
  const { getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  if (!currentTrip) return null;

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = await getToken();
    if (!token) return;
    const text = await file.text();
    try {
      setStatus('Importing...');
      const updatedTrip = await importGpx(token, currentTrip.id, text);
      setCurrentTrip(updatedTrip);
      setStatus('Imported successfully');
    } catch {
      setStatus('Import failed');
    } finally {
      // Reset file input so the same file can be re-imported
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTimeout(() => setStatus(null), 3000);
    }
  };

  const handleExport = async () => {
    const token = await getToken();
    if (!token) return;
    try {
      setStatus('Exporting...');
      const gpx = await exportGpx(token, currentTrip.id);
      const blob = new Blob([gpx], { type: 'application/gpx+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentTrip.title.replace(/\s+/g, '-').toLowerCase()}.gpx`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus('Downloaded');
    } catch {
      setStatus('Export failed');
    } finally {
      setTimeout(() => setStatus(null), 3000);
    }
  };

  return (
    <div className="border-t border-slate-800 p-4">
      <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
        GPX
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 rounded bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-700"
        >
          Import
        </button>
        <button
          onClick={handleExport}
          className="flex-1 rounded bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-700"
        >
          Export
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".gpx"
          className="hidden"
          onChange={handleImport}
        />
      </div>
      {status && (
        <p className="mt-2 text-xs text-slate-400">{status}</p>
      )}
    </div>
  );
}
