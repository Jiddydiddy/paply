"use client";

import { useState } from "react";
import Papa from "papaparse";
import { X, Upload, UserPlus, AlertCircle, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  orgId: string;
  seatLimit: number;
  currentCount: number;
  onClose: () => void;
  onAdded: () => void;
}

const NI_REGEX = /^[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z][0-9]{6}[A-D]$/i;

function isValidNI(ni: string): boolean {
  return NI_REGEX.test(ni.replace(/\s/g, ""));
}

export default function AddEmployeeModal({ orgId, seatLimit, currentCount, onClose, onAdded }: Props) {
  const [activeTab, setActiveTab] = useState<"single" | "csv">("single");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Single form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [startDate, setStartDate] = useState("");
  const [grossSalary, setGrossSalary] = useState("");
  const [employmentType, setEmploymentType] = useState("full_time");
  const [niNumber, setNiNumber] = useState("");

  // CSV state
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [csvError, setCsvError] = useState("");
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [fileDropping, setFileDropping] = useState(false);

  const niValid = niNumber === "" || isValidNI(niNumber);

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !startDate || !grossSalary) {
      setError("Please fill in all required fields.");
      return;
    }
    setSending(true);
    setError("");

    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email,
        job_title: jobTitle || null,
        department: department || null,
        start_date: startDate,
        gross_salary: grossSalary,
        employment_type: employmentType,
        ni_number: niNumber || null,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Failed to add employee.");
      setSending(false);
      return;
    }
    setSuccess(true);
    setTimeout(() => {
      onAdded();
      onClose();
    }, 800);
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setCsvError("");
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setCsvError(`CSV parse error: ${results.errors[0].message}`);
          return;
        }
        const headers = results.meta.fields ?? [];
        setCsvHeaders(headers);
        setCsvRows(results.data);
      },
      error: (err: Error) => {
        setCsvError(err.message);
      },
    });
  };

  const handleCSVImport = async () => {
    if (csvRows.length === 0) return;
    setSending(true);
    setError("");

    const employees = csvRows.map((row) => ({
      first_name: row.first_name || row["First Name"] || "",
      last_name: row.last_name || row["Last Name"] || "",
      email: row.email || row["Email"] || "",
      department: row.department || row["Department"] || null,
      gross_salary: row.gross_salary || row["Salary"] || "0",
      start_date: row.start_date || row["Start Date"] || new Date().toISOString().slice(0, 10),
      employment_type: "full_time",
      ni_number: row.ni_number || null,
    }));

    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employees }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Failed to import employees.");
      setSending(false);
      return;
    }
    onAdded();
    onClose();
  };

  // Find invalid NI numbers in CSV data
  const invalidNIRows = csvRows.filter((row) => {
    const ni = row.ni_number;
    return ni && ni.trim() !== "" && !isValidNI(ni);
  });

  const inputClass =
    "bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors";

  const labelClass =
    "block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="max-w-2xl w-full mx-4 bg-surface rounded-2xl border border-surface-border shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border flex-shrink-0">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-coral" />
              <h2 className="text-base font-semibold text-cream">
                Add employee
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-cream-muted hover:text-cream transition-colors rounded-lg p-1 hover:bg-surface-hover"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Seat usage */}
          <div className="px-6 py-3 border-b border-surface-border bg-surface-hover/50 flex items-center justify-between text-xs">
            <span className="text-cream-muted">
              Seats: <span className="text-cream font-medium">{currentCount} / {seatLimit === 99999 ? "∞" : seatLimit}</span>
            </span>
            {currentCount >= seatLimit && (
              <span className="text-coral font-medium">Seat limit reached — upgrade to add more</span>
            )}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-surface-border flex-shrink-0">
            <button
              onClick={() => setActiveTab("single")}
              className={cn(
                "px-6 py-3 text-sm font-medium transition-colors",
                activeTab === "single"
                  ? "border-b-2 border-coral text-cream"
                  : "text-cream-muted hover:text-cream"
              )}
            >
              Single
            </button>
            <button
              onClick={() => setActiveTab("csv")}
              className={cn(
                "px-6 py-3 text-sm font-medium transition-colors flex items-center gap-1.5",
                activeTab === "csv"
                  ? "border-b-2 border-coral text-cream"
                  : "text-cream-muted hover:text-cream"
              )}
            >
              <Upload className="w-4 h-4" />
              CSV Import
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto flex-1 px-6 py-5">
            {activeTab === "single" ? (
              <form onSubmit={handleSingleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* First name */}
                  <div>
                    <label className={labelClass}>First name *</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jane"
                      className={inputClass}
                      required
                    />
                  </div>
                  {/* Last name */}
                  <div>
                    <label className={labelClass}>Last name *</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Smith"
                      className={inputClass}
                      required
                    />
                  </div>
                  {/* Email */}
                  <div className="col-span-2">
                    <label className={labelClass}>Email address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane.smith@company.com"
                      className={inputClass}
                      required
                    />
                  </div>
                  {/* Job title */}
                  <div>
                    <label className={labelClass}>Job title</label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Software Engineer"
                      className={inputClass}
                    />
                  </div>
                  {/* Department */}
                  <div>
                    <label className={labelClass}>Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Engineering"
                      className={inputClass}
                    />
                  </div>
                  {/* Start date */}
                  <div>
                    <label className={labelClass}>Start date *</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className={cn(inputClass, "cursor-pointer")}
                      required
                    />
                  </div>
                  {/* Gross salary */}
                  <div>
                    <label className={labelClass}>Gross salary (£) *</label>
                    <input
                      type="number"
                      value={grossSalary}
                      onChange={(e) => setGrossSalary(e.target.value)}
                      placeholder="35000"
                      min={0}
                      className={inputClass}
                      required
                    />
                  </div>
                  {/* Employment type */}
                  <div>
                    <label className={labelClass}>Employment type</label>
                    <select
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value)}
                      className={cn(inputClass, "cursor-pointer")}
                    >
                      <option value="full_time">Full time</option>
                      <option value="part_time">Part time</option>
                      <option value="contractor">Contractor</option>
                    </select>
                  </div>
                  {/* NI number */}
                  <div>
                    <label className={labelClass}>NI number</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={niNumber}
                        onChange={(e) =>
                          setNiNumber(e.target.value.toUpperCase())
                        }
                        placeholder="AB123456C"
                        maxLength={9}
                        className={cn(
                          inputClass,
                          "pr-10",
                          niNumber !== "" &&
                            !niValid &&
                            "border-red-500/60 focus:border-red-500/80",
                          niNumber !== "" &&
                            niValid &&
                            "border-green/50 focus:border-green/70"
                        )}
                      />
                      {niNumber !== "" && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2">
                          {niValid ? (
                            <Check className="w-4 h-4 text-green" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-400" />
                          )}
                        </span>
                      )}
                    </div>
                    {niNumber !== "" && !niValid && (
                      <p className="text-xs text-red-400 mt-1">
                        Invalid NI number format
                      </p>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending || (niNumber !== "" && !niValid)}
                  className="w-full bg-coral text-white py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {success ? (
                    <>
                      <Check className="w-4 h-4" />
                      Employee added!
                    </>
                  ) : sending ? (
                    "Adding..."
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Add employee
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* CSV Tab */
              <div className="space-y-4">
                {/* Drop zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setFileDropping(true);
                  }}
                  onDragLeave={() => setFileDropping(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setFileDropping(false);
                    const file = e.dataTransfer.files[0];
                    handleFileChange(file ?? null);
                  }}
                  className={cn(
                    "border-2 border-dashed border-surface-border rounded-xl p-10 text-center cursor-pointer hover:border-coral/40 transition-colors relative",
                    fileDropping && "border-coral/60 bg-coral/5"
                  )}
                >
                  <input
                    type="file"
                    accept=".csv"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0] ?? null)
                    }
                  />
                  <Upload className="w-8 h-8 text-cream-muted mx-auto mb-3" />
                  <p className="text-sm text-cream font-medium">
                    Drop your CSV here or click to browse
                  </p>
                  <p className="text-xs text-cream-muted mt-2">
                    Expected columns: first_name, last_name, email, department,
                    gross_salary, start_date
                  </p>
                </div>

                {/* CSV error */}
                {csvError && (
                  <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {csvError}
                  </div>
                )}

                {/* Invalid NI warning */}
                {invalidNIRows.length > 0 && (
                  <div className="flex items-start gap-2 text-sm text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">
                        {invalidNIRows.length} row
                        {invalidNIRows.length !== 1 ? "s" : ""} with invalid NI
                        number format
                      </p>
                      <p className="text-xs mt-0.5 text-yellow-400/70">
                        These employees will be imported but their NI numbers
                        should be corrected.
                      </p>
                    </div>
                  </div>
                )}

                {/* Preview table */}
                {csvRows.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-cream-muted uppercase tracking-wider">
                        Preview (first 5 rows)
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-green-dim text-green border border-green/20">
                        {csvRows.length} employee
                        {csvRows.length !== 1 ? "s" : ""} ready to import
                      </span>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-surface-border">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-surface-border bg-surface-hover">
                            {csvHeaders.slice(0, 6).map((h) => (
                              <th
                                key={h}
                                className="px-3 py-2 text-left text-cream-muted font-medium"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {csvRows.slice(0, 5).map((row, i) => (
                            <tr
                              key={i}
                              className="border-b border-surface-border last:border-0"
                            >
                              {csvHeaders.slice(0, 6).map((h) => (
                                <td
                                  key={h}
                                  className="px-3 py-2 text-cream-muted"
                                >
                                  {row[h] ?? "—"}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {csvRows.length > 0 && (
                  <>
                    {currentCount + csvRows.length > seatLimit && (
                      <p className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-lg px-3 py-2">
                        This import would exceed your seat limit ({seatLimit}). You can add up to {Math.max(0, seatLimit - currentCount)} more employees.
                      </p>
                    )}
                    <button
                      onClick={handleCSVImport}
                      disabled={sending || currentCount + csvRows.length > seatLimit}
                      className="w-full bg-coral text-white py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sending
                        ? "Importing..."
                        : `Import ${csvRows.length} employee${csvRows.length !== 1 ? "s" : ""}`}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
