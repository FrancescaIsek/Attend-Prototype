"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Clock, CheckCircle2, ChevronRight, Activity } from "lucide-react";
import { useStore, FlagSeverity } from "../lib/store";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

const formatTime = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const severityMap: Record<FlagSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export default function OverviewPage() {
  const { rooms, flags, kpis, tick } = useStore();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      tick();
      setNow(Date.now());
    }, 10000);
    return () => clearInterval(interval);
  }, [tick]);

  const openFlags = useMemo(() => {
    return [...flags]
      .filter((f) => f.status === "open")
      .sort((a, b) => severityMap[b.severity] - severityMap[a.severity] || b.timestamp.getTime() - a.timestamp.getTime());
  }, [flags]);

  const topDriver = openFlags[0];

  return (
    <div className="flex flex-col gap-6 p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EDF1F5] tracking-tight">OR Operations Overview</h1>
          <p className="text-sm text-[#9AA6B2] mt-1">Real-time facility status and compliance tracking</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#5FBE8D] bg-[#5FBE8D]/10 px-3 py-1.5 rounded-full border border-[#5FBE8D]/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5FBE8D] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5FBE8D]"></span>
          </span>
          Live Data Active
        </div>
      </div>

      {topDriver && (
        <div className="bg-[#E0654F]/10 border border-[#E0654F]/30 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-[#E0654F]" />
            <div>
              <p className="text-sm font-semibold text-[#E0654F]">Needs attention first: {topDriver.title}</p>
              <p className="text-xs text-[#9AA6B2]">
                Room {rooms.find(r => r.id === topDriver.roomId)?.name} • Detected {formatTime(Math.floor((now - topDriver.timestamp.getTime()) / 60000))} ago
              </p>
            </div>
          </div>
          <Link href={`/flags/${topDriver.id}`} className="text-sm font-medium text-[#EDF1F5] hover:text-[#5FA8E0] transition-colors flex items-center">
            Review Flag <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#9AA6B2]">First-case On-time</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#EDF1F5] font-mono">{kpis.firstCaseOnTime.toFixed(1)}%</span>
              <span className={`text-xs font-medium ${kpis.firstCaseOnTime < 80 ? 'text-[#E0654F]' : 'text-[#5FBE8D]'}`}>
                {kpis.firstCaseOnTime < 80 ? '-1.5% under target (80%)' : '+2.1% over target (80%)'}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#9AA6B2]">Avg Turnover Time</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#EDF1F5] font-mono">{kpis.avgTurnoverTime.toFixed(1)}m</span>
              <span className={`text-xs font-medium ${kpis.avgTurnoverTime > 25 ? 'text-[#E0654F]' : 'text-[#5FBE8D]'}`}>
                {kpis.avgTurnoverTime > 25 ? '+4m over target (21m)' : '-2m under target (26m)'}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#9AA6B2]">Disinfection Compliance</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#EDF1F5] font-mono">{kpis.disinfectionCompliance.toFixed(1)}%</span>
              <span className="text-xs font-medium text-[#5FBE8D]">
                Meets target (90%)
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#9AA6B2]">Open Safety Flags</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-[#EDF1F5] font-mono">{kpis.openFlags}</span>
              <span className={`text-xs font-medium ${kpis.openFlags > 0 ? 'text-[#E0A94F]' : 'text-[#5FBE8D]'}`}>
                {kpis.openFlags > 0 ? 'Requires review' : 'All clear'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-4">
          <h2 className="text-lg font-medium text-[#EDF1F5]">Operating Rooms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rooms.map((room) => {
              const statusColors = {
                "In Procedure": "text-[#5FA8E0] bg-[#5FA8E0]/10 border-[#5FA8E0]/20",
                "Turnover": "text-[#E0A94F] bg-[#E0A94F]/10 border-[#E0A94F]/20",
                "Ready": "text-[#5FBE8D] bg-[#5FBE8D]/10 border-[#5FBE8D]/20",
                "Flag Open": "text-[#E0654F] bg-[#E0654F]/10 border-[#E0654F]/20",
              };
              
              return (
                <Card key={room.id} className="overflow-hidden">
                  <div className={`px-4 py-3 border-b border-[#2A313B] flex items-center justify-between ${room.status === 'Flag Open' ? 'bg-[#E0654F]/5' : ''}`}>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-[#EDF1F5]">{room.name}</h3>
                      <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${statusColors[room.status]}`}>
                        {room.status}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#9AA6B2] flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(room.timeInStatus)}
                    </span>
                  </div>
                  <CardContent className="p-4 bg-[#12161C]/50">
                    {room.currentCase ? (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-[#6B7684]">Procedure</span>
                          <span className="text-[#EDF1F5] font-medium">{room.currentCase}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#6B7684]">Surgeon</span>
                          <span className="text-[#EDF1F5]">{room.surgeon}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-12 flex items-center justify-center text-sm text-[#6B7684] italic">
                        No active procedure
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-[#EDF1F5]">Live Flag Feed</h2>
            <Activity className="h-4 w-4 text-[#9AA6B2]" />
          </div>
          <div className="flex flex-col gap-3">
            {openFlags.length === 0 ? (
              <Card className="border-dashed border-[#2A313B] bg-transparent">
                <CardContent className="p-8 text-center flex flex-col items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-[#5FBE8D] mb-3 opacity-80" />
                  <p className="text-[#EDF1F5] font-medium">All clear</p>
                  <p className="text-sm text-[#6B7684] mt-1">No open safety or compliance flags.</p>
                </CardContent>
              </Card>
            ) : (
              openFlags.map((flag) => (
                <Link key={flag.id} href={`/flags/${flag.id}`}>
                  <Card className="hover:border-[#5FA8E0]/50 transition-colors cursor-pointer group relative overflow-hidden">
                    {flag.severity === 'critical' && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#E0654F]"></div>
                    )}
                    <CardContent className="p-4 pl-5 flex flex-col gap-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant={flag.severity}>{flag.severity}</Badge>
                          <span className="text-xs font-mono text-[#6B7684]">
                            {Math.floor((now - flag.timestamp.getTime()) / 60000)}m ago
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#2A313B] group-hover:text-[#5FA8E0] transition-colors" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-[#EDF1F5] leading-snug group-hover:text-[#5FA8E0] transition-colors">
                          {flag.title}
                        </h4>
                        <p className="text-xs text-[#9AA6B2] mt-1">
                          {rooms.find(r => r.id === flag.roomId)?.name} • {flag.detectionType}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
