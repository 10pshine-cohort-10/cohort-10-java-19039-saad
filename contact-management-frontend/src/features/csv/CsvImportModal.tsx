import {
  AlertCircle,
  Download,
  FileSpreadsheet,
  FileText,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/modals/Modal';
import { parseApiError } from '../../utils/errors';
import { csvApi, type CsvImportSummary } from './csvApi';


interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}


export function CsvImportModal({ isOpen, onClose, onSuccess }: CsvImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [summary, setSummary] = useState<CsvImportSummary | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Har close/reset par badalta hai, taake purani import ka result naye form ko na chhue
  const sessionRef = useRef(0);

  const resetState = () => {
    sessionRef.current += 1;
    setFile(null);
    setSummary(null);
    setIsUploading(false);
  };

useEffect(() => {
  sessionRef.current += 1;
}, [isOpen]);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a standard CSV (.csv) file.');
      return;
    }

    if (selected.size > 2 * 1024 * 1024) {
      toast.error('File size exceeds the 2 MB maximum limit.');
      return;
    }

    setFile(selected);
    setSummary(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;

    if (!dropped.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a standard CSV (.csv) file.');
      return;
    }

    if (dropped.size > 2 * 1024 * 1024) {
      toast.error('File size exceeds the 2 MB maximum limit.');
      return;
    }

    setFile(dropped);
    setSummary(null);
  };

  const handleImport = async () => {
    if (!file) return;
    const session = sessionRef.current; // function ke shuru mein
setIsUploading(true);
try {
  const result = await csvApi.importCsv(file);
  onSuccess();
  if (session === sessionRef.current) {
    setSummary(result);
  }
} catch (err) {
  if (session === sessionRef.current) {
    toast.error(parseApiError(err).message);
  }
} finally {
  if (session === sessionRef.current) {
    setIsUploading(false);
  }
}
};
  const handleDownloadTemplate = async () => {
    try {
      await csvApi.downloadTemplate();
      toast.success('Template downloaded');
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  const handleDownloadFailedErrors = () => {
    if (!summary || summary.errors.length === 0) return;
    const header = 'Row Number,Failure Reason\n';
    const rows = summary.errors.map((e) => `${e.rowNumber},"${e.reason.replace(/"/g, '""')}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'failed_contacts_report.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Contacts from CSV"
      description="Upload a CSV file containing contacts to bulk import into your directory."
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Template Download Banner */}
        <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 p-3.5">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-5 w-5 text-bronze-600" />
            <div>
              <p className="text-xs font-semibold text-charcoal-800">Need the CSV format template?</p>
              <p className="text-[11px] text-charcoal-500">Download the formatted template with required columns.</p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={handleDownloadTemplate}
            leadingIcon={<Download className="h-3.5 w-3.5" />}
            className="text-xs py-1.5 px-3"
          >
            Template
          </Button>
        </div>

        {/* Drag and Drop Zone */}
        {!summary && (
          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sand-300 bg-sand-50/40 px-6 py-10 text-center transition hover:border-bronze-500 hover:bg-sand-50"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-sand-200 text-charcoal-700">
                <UploadCloud className="h-6 w-6 text-bronze-600" />
              </div>
              <p className="mt-3 text-sm font-medium text-charcoal-800">
                Click to browse or drag and drop your CSV
              </p>
              <p className="mt-1 text-xs text-charcoal-400">
                Standard UTF-8 CSV, up to 2 MB (max 5,000 rows)
              </p>

              {file && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 shadow-sm border border-sand-200 text-xs font-medium text-charcoal-800">
                  <FileText className="h-4 w-4 text-bronze-600" />
                  <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="ml-1 text-charcoal-400 hover:text-danger-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Import Results Summary */}
        {summary && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-bronze-600">
              Import Summary
            </h4>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-3 text-center">
                <p className="text-xl font-bold text-charcoal-900">{summary.totalRows}</p>
                <p className="text-[11px] text-charcoal-500">Total Processed</p>
              </div>

              <div className="rounded-xl border border-success-600/20 bg-success-50 p-3 text-center">
                <p className="text-xl font-bold text-success-600">{summary.importedRows}</p>
                <p className="text-[11px] text-success-600">Imported</p>
              </div>

              <div className="rounded-xl border border-sand-300 bg-sand-50 p-3 text-center">
                <p className="text-xl font-bold text-charcoal-600">{summary.duplicateRows}</p>
                <p className="text-[11px] text-charcoal-500">Duplicates</p>
              </div>

              <div className="rounded-xl border border-danger-600/20 bg-danger-50 p-3 text-center">
                <p className="text-xl font-bold text-danger-600">{summary.failedRows}</p>
                <p className="text-[11px] text-danger-600">Failed Rows</p>
              </div>
            </div>

            {/* Error details table if any failures */}
            {summary.errors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-danger-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Row Validation Errors ({summary.errors.length})
                  </p>
                  <button
                    onClick={handleDownloadFailedErrors}
                    className="text-xs font-medium text-bronze-600 underline hover:no-underline"
                  >
                    Download error report CSV
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto rounded-xl border border-sand-200 bg-white">
                  <table className="min-w-full text-left text-xs">
                    <thead className="bg-sand-50 text-charcoal-500 sticky top-0">
                      <tr>
                        <th className="px-3 py-1.5">Row</th>
                        <th className="px-3 py-1.5">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-100">
                      {summary.errors.map((err, i) => (
                        <tr key={i}>
                          <td className="px-3 py-1.5 font-medium text-charcoal-800">#{err.rowNumber}</td>
                          <td className="px-3 py-1.5 text-danger-600">{err.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-sand-200 pt-5">
          <Button variant="secondary" onClick={handleClose} disabled={isUploading}>
            {summary ? 'Done' : 'Cancel'}
          </Button>

          {!summary && (
            <Button
              variant="primary"
              onClick={handleImport}
              disabled={!file}
              loading={isUploading}
            >
              Start Import
            </Button>
          )}

          {summary && (
            <Button
              variant="secondary"
              onClick={resetState}
            >
              Import Another File
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
  }
