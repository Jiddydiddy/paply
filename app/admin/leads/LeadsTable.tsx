"use client";

import { Download } from "lucide-react";

interface Lead {
  id: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  headcount: string | null;
  role: string | null;
  industry: string | null;
  source: string | null;
  created_at: string;
}

interface Props {
  leads: Lead[];
  exportOnly?: boolean;
}

export default function LeadsTable({ leads, exportOnly }: Props) {
  const handleExport = () => {
    const headers = ["Date", "Email", "Phone", "Company", "Headcount", "Role", "Industry", "Source"];
    const rows = leads.map((l) => [
      new Date(l.created_at).toISOString(),
      l.email,
      l.phone ?? "",
      l.company_name ?? "",
      l.headcount ?? "",
      l.role ?? "",
      l.industry ?? "",
      l.source ?? "",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paply-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (exportOnly) {
    return (
      <button
        onClick={handleExport}
        className="flex items-center gap-2 bg-surface-hover border border-surface-border text-cream-muted hover:text-cream px-4 py-2 rounded-lg text-sm transition-colors"
      >
        <Download className="w-4 h-4" />
        Export CSV
      </button>
    );
  }

  return null;
}
