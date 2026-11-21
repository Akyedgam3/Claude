export const asset = (p?: string) => !p ? "" : /^(https?:|data:|blob:)/.test(p) ? p : import.meta.env.BASE_URL + p.replace(/^\//, "");
export const cls = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = "﻿" + rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = name; a.click();
}
export const DAY = 864e5;
