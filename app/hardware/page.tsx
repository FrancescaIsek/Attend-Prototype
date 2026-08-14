"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, Filter, ServerCrash, RefreshCw, Crosshair } from "lucide-react";
import { useStore, DeviceStatus } from "../../lib/store";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";

export default function HardwareFleetPage() {
  const { devices, rooms } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | "All">("All");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredDevices = useMemo(() => {
    return devices.filter(device => {
      const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            device.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "All" || device.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [devices, searchQuery, statusFilter]);

  return (
    <div className="flex flex-col gap-6 p-8 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-semibold text-[#EDF1F5] tracking-tight">Hardware Fleet</h1>
        <p className="text-sm text-[#9AA6B2] mt-1">Manage and monitor edge computing nodes and sensor arrays</p>
      </div>

      <Card>
        <div className="p-4 border-b border-[#2A313B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#12161C] rounded-t-xl">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7684]" />
            <input
              type="text"
              placeholder="Search by ID or name..."
              className="w-full bg-[#0A0C0F] border border-[#2A313B] rounded-md pl-9 pr-4 py-2 text-sm text-[#EDF1F5] focus:outline-none focus:ring-1 focus:ring-[#5FA8E0] placeholder:text-[#6B7684]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#9AA6B2]" />
            <div className="flex bg-[#0A0C0F] rounded-md border border-[#2A313B] p-1">
              {(["All", "Online", "Warning", "Maintenance", "Offline"] as const).map(status => (
                <button
                  key={status}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors ${
                    statusFilter === status 
                      ? "bg-[#181D25] text-[#EDF1F5] shadow-sm" 
                      : "text-[#9AA6B2] hover:text-[#EDF1F5]"
                  }`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#181D25]/50 border-b border-[#2A313B] text-[#9AA6B2]">
              <tr>
                <th className="px-6 py-4 font-medium">Device</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Firmware</th>
                <th className="px-6 py-4 font-medium">Last Check-in</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A313B]">
              {filteredDevices.map(device => {
                const room = rooms.find(r => r.id === device.roomId);
                const statusColors = {
                  "Online": "text-[#5FBE8D] bg-[#5FBE8D]/10",
                  "Offline": "text-[#E0654F] bg-[#E0654F]/10",
                  "Warning": "text-[#E0A94F] bg-[#E0A94F]/10",
                  "Maintenance": "text-[#5FA8E0] bg-[#5FA8E0]/10",
                };
                
                return (
                  <tr key={device.id} className="hover:bg-[#181D25]/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#EDF1F5]">{device.name}</div>
                      <div className="text-xs font-mono text-[#6B7684] mt-0.5">{device.id}</div>
                    </td>
                    <td className="px-6 py-4 text-[#EDF1F5]">{room?.name || "Unassigned"}</td>
                    <td className="px-6 py-4 text-[#9AA6B2]">{device.type}</td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${statusColors[device.status]}`}>
                        {device.status}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#EDF1F5] font-mono text-xs">{device.firmware}</td>
                    <td className="px-6 py-4 text-[#9AA6B2] text-xs">
                      {Math.floor((now - device.lastCheckIn.getTime()) / 60000)}m ago
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" title="Reboot">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Recalibrate">
                          <Crosshair className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Flag for Repair" className="hover:text-[#E0654F]">
                          <ServerCrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredDevices.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#9AA6B2]">
                    No devices match the current filters.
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
