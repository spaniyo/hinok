import { useRef, useState } from 'react';
import { api, getToken } from '../api.js';
import { useToast } from '../toast.jsx';
import { Download, Upload } from 'lucide-react';

export default function ImportExport({ resource, onImported, exportOnly }) {
  const input = useRef(null);
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const res = await fetch(`/api/io/${resource}`, {
        headers: { Authorization: getToken() ? `Bearer ${getToken()}` : '' },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Export failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hinok-${resource}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${resource} CSV`);
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
    } finally {
      setBusy(false);
    }
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const csv = await file.text();
      const data = await api(`/io/${resource}`, { method: 'POST', body: { csv } });
      toast.success(`Successfully imported ${data.count} records`);
      onImported?.();
    } catch (err) {
      toast.error(err.message || 'Failed to import CSV');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="io-wrap">
      <div className="io-bar">
        <button
          type="button"
          className="btn ghost small"
          onClick={download}
          disabled={busy}
          title="Export as CSV"
        >
          <Download size={13} />
          <span>Export</span>
        </button>
        {exportOnly ? null : (
          <>
            <button
              type="button"
              className="btn ghost small"
              onClick={() => input.current?.click()}
              disabled={busy}
              title="Import from CSV"
            >
              <Upload size={13} />
              <span>Import</span>
            </button>
            <input ref={input} type="file" accept=".csv,text/csv" onChange={upload} hidden />
          </>
        )}
      </div>
    </div>
  );
}
