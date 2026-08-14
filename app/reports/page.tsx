"use client";

import { useState } from "react";
import { Download, Search, Filter } from "lucide-react";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";

interface AuditEvent {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  resource: string;
  details: string;
}

const mockAuditLogs: AuditEvent[] = [
  { id: "log-102", timestamp: new Date(Date.now() - 1000 * 60 * 5), user: "System (Auto)", action: "CREATE_FLAG", resource: "or-4", details: "Computer vision detected missing sterile instrument tray." },
  { id: "log-101", timestamp: new Date(Date.now() - 1000 * 60 * 15), user: "Jane Doe (Charge Nurse)", action: "RESOLVE_FLAG", resource: "flg-003", details: "Unauthorized personnel cleared from field. Confirmed resolved." },
  { id: "log-100", timestamp: new Date(Date.now() - 1000 * 60 * 45), user: "System (Auto)", action: "DEVICE_REBOOT", resource: "dev-03", details: "Automatic remote reboot initiated after connection loss." },
  { id: "log-099", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), user: "Admin User", action: "FIRMWARE_UPDATE", resource: "dev-01", details: "Updated firmware to v2.1.4 successfully." },
  { id: "log-098", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), user: "System (Auto)", action: "CREATE_FLAG", resource: "or-1", details: "Personnel tracking anomaly detected." },
];

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = mockAuditLogs.filter(log => 
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.resource.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const downloadCSV = () => {
    // Generate mock CSV
    const headers = ["ID", "Timestamp", "User", "Action", "Resource", "Details"];
    const rows = filteredLogs.map(log => [
      log.id,
      log.timestamp.toISOString(),
      `"${log.user}"`,
      log.action,
      log.resource,
      `"${log.details}"`
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "attend_audit_log_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EDF1F5] tracking-tight">Reports & Audit Log</h1>
          <p className="text-sm text-[#9AA6B2] mt-1">Compliance record-keeping and system audit trails</p>
        </div>
        <Button onClick={downloadCSV} className="flex items-center gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card>
        <div className="p-4 border-b border-[#2A313B] flex items-center gap-4 bg-[#12161C] rounded-t-xl">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7684]" />
            <input
              type="text"
              placeholder="Search by action, user, or resource..."
              className="w-full bg-[#0A0C0F] border border-[#2A313B] rounded-md pl-9 pr-4 py-2 text-sm text-[#EDF1F5] focus:outline-none focus:ring-1 focus:ring-[#5FA8E0] placeholder:text-[#6B7684]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Filter className="h-4 w-4 mr-2" /> More Filters
          </Button>
        </div>
        
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#181D25]/50 border-b border-[#2A313B] text-[#9AA6B2]">
              <tr>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">Action</th>
                <th className="px-6 py-4 font-medium">User / System</th>
                <th className="px-6 py-4 font-medium">Resource</th>
                <th className="px-6 py-4 font-medium w-full">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A313B]">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#181D25]/30 transition-colors">
                  <td className="px-6 py-4 text-[#9AA6B2] font-mono text-xs">
                    {log.timestamp.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-[#181D25] text-[#EDF1F5] border border-[#2A313B] rounded text-xs font-mono">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#EDF1F5]">{log.user}</td>
                  <td className="px-6 py-4 text-[#9AA6B2] font-mono text-xs">{log.resource}</td>
                  <td className="px-6 py-4 text-[#9AA6B2] max-w-[300px] truncate" title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#9AA6B2]">
                    No audit logs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
