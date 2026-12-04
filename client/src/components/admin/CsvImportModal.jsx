import { useState } from "react";
import { Upload, AlertCircle } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { importInquiriesCsv } from "../../api/inquiryApi";
import { getApiErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";

const parseCsvLine = (line) => {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const FIELD_MAP_KEYS = [
  { key: "fullName", label: "Full Name *" },
  { key: "companyName", label: "Company Name *" },
  { key: "email", label: "Email *" },
  { key: "phone", label: "Phone *" },
  { key: "country", label: "Country" },
  { key: "industry", label: "Industry" },
  { key: "companySize", label: "Company Size" },
  { key: "message", label: "Message" },
];

const CsvImportModal = ({ open, onClose, onImported }) => {
  const toast = useToast();
  const [headers, setHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [mapping, setMapping] = useState({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        toast.error("CSV must include a header row and at least one data row.");
        return;
      }

      const hdrs = parseCsvLine(lines[0]);
      const dataRows = lines.slice(1, 251).map(parseCsvLine);
      setHeaders(hdrs);
      setRawRows(dataRows);

      // Auto-map common column names
      const auto = {};
      FIELD_MAP_KEYS.forEach(({ key }) => {
        const idx = hdrs.findIndex((h) => {
          const norm = h.toLowerCase().replace(/[^a-z]/g, "");
          return norm === key.toLowerCase() || norm.includes(key.toLowerCase());
        });
        if (idx !== -1) auto[key] = idx;
      });
      setMapping(auto);
    };
    reader.readAsText(file);
  };

  const buildMappedRows = () => {
    return rawRows.map((cells) => {
      const row = {};
      FIELD_MAP_KEYS.forEach(({ key }) => {
        const idx = mapping[key];
        if (idx !== undefined && idx !== "" && cells[idx] !== undefined) {
          row[key] = cells[idx];
        }
      });
      return row;
    });
  };

  const handleConfirmImport = async () => {
    const mapped = buildMappedRows();
    if (mapped.length === 0) return;

    try {
      setImporting(true);
      const { data } = await importInquiriesCsv(mapped);
      setResult(data.data);
      toast.success(data.message);
      onImported?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "CSV import failed."));
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Inquiries from CSV"
      subtitle="Upload a CSV file (max 250 rows), verify column mappings, and preview before importing."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-6 text-center transition hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-950">
          <Upload size={22} className="text-indigo-600 dark:text-indigo-400" />
          <span className="mt-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
            Select a .csv file to preview
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFile}
            className="hidden"
          />
        </label>

        {headers.length > 0 && (
          <>
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Column Mapping ({rawRows.length} rows detected)
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {FIELD_MAP_KEYS.map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {label}
                    </span>
                    <select
                      value={mapping[key] ?? ""}
                      onChange={(e) =>
                        setMapping((m) => ({
                          ...m,
                          [key]: e.target.value === "" ? undefined : Number(e.target.value),
                        }))
                      }
                      className="w-40 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="">-- Ignore --</option>
                      {headers.map((h, i) => (
                        <option key={`${h}-${i}`} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Preview (first 3 rows)
              </p>
              <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                {buildMappedRows()
                  .slice(0, 3)
                  .map((r, i) => (
                    <div
                      key={i}
                      className="truncate rounded-lg bg-zinc-50 px-2.5 py-1.5 dark:bg-zinc-950"
                    >
                      {r.fullName || "(no name)"} · {r.companyName || "(no company)"} ·{" "}
                      {r.email || "(no email)"}
                    </div>
                  ))}
              </div>
            </div>

            {result && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <p className="font-semibold text-indigo-800 dark:text-indigo-200">
                  Import Summary: {result.importedCount} imported,{" "}
                  {result.skippedCount} skipped.
                </p>
                {(result.errors || []).slice(0, 5).map((err, i) => (
                  <p key={i} className="mt-1 flex items-center gap-1 text-rose-600">
                    <AlertCircle size={12} /> Row {err.row}: {err.reason}
                  </p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button onClick={handleConfirmImport} loading={importing}>
                Confirm &amp; Import {rawRows.length} Rows
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default CsvImportModal;
