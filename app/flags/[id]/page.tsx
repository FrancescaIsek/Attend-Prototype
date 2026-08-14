"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, X, AlertOctagon, BrainCircuit, Activity, Clock } from "lucide-react";
import { useStore } from "../../../lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";

function RoomSchematic() {
  return (
    <div className="relative w-full aspect-video bg-[#12161C] border border-[#2A313B] rounded-lg overflow-hidden flex items-center justify-center p-4">
      <svg width="100%" height="100%" viewBox="0 0 800 450" className="opacity-50">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#2A313B" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="800" height="450" fill="url(#grid)" />
        
        {/* Operating Table */}
        <rect x="300" y="150" width="200" height="80" rx="10" fill="#181D25" stroke="#5FA8E0" strokeWidth="2" />
        
        {/* Instrument Tables */}
        <rect x="150" y="100" width="80" height="120" rx="4" fill="#181D25" stroke="#6B7684" strokeWidth="2" />
        <rect x="550" y="120" width="100" height="60" rx="4" fill="#181D25" stroke="#6B7684" strokeWidth="2" />
        
        {/* Anesthesia Cart */}
        <rect x="350" y="50" width="100" height="60" rx="4" fill="#181D25" stroke="#6B7684" strokeWidth="2" />
        
        {/* Doors */}
        <path d="M 0 350 L 50 350" stroke="#6B7684" strokeWidth="4" />
        <path d="M 750 100 L 800 100" stroke="#6B7684" strokeWidth="4" />
      </svg>
      
      {/* Pulsing Marker */}
      <div className="absolute top-[35%] left-[25%] -translate-x-1/2 -translate-y-1/2">
        <span className="relative flex h-6 w-6">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E0654F] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-6 w-6 bg-[#E0654F] border-2 border-[#12161C]"></span>
        </span>
      </div>
    </div>
  );
}

export default function FlagDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { flags, rooms, resolveFlag } = useStore();
  const [note, setNote] = useState("");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  const flag = flags.find(f => f.id === resolvedParams.id);
  
  if (!flag) {
    return (
      <div className="p-8 text-[#EDF1F5]">
        <Link href="/" className="inline-flex items-center text-sm text-[#9AA6B2] hover:text-[#EDF1F5] mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Overview
        </Link>
        <p>Flag not found.</p>
      </div>
    );
  }

  const room = rooms.find(r => r.id === flag.roomId);

  const handleResolve = (status: "resolved" | "false_positive") => {
    resolveFlag(flag.id, status);
    router.push("/");
  };

  return (
    <div className="flex flex-col gap-6 p-8 max-w-5xl mx-auto w-full">
      <div>
        <Link href="/" className="inline-flex items-center text-sm text-[#9AA6B2] hover:text-[#EDF1F5] mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Overview
        </Link>
        
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant={flag.severity} className="uppercase px-2.5 py-1 tracking-wider text-[10px]">{flag.severity}</Badge>
              {flag.status !== 'open' && (
                <Badge variant="outline" className="text-[#9AA6B2] bg-[#181D25]">
                  {flag.status === 'resolved' ? 'Resolved' : 'False Positive'}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-semibold text-[#EDF1F5] tracking-tight">{flag.title}</h1>
            <p className="text-[#9AA6B2] mt-1">
              Detected in {room?.name} • {flag.timestamp.toLocaleTimeString()}
            </p>
          </div>
          
          {flag.status === "open" && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => handleResolve("false_positive")}>
                <X className="h-4 w-4 mr-2" /> Mark False Positive
              </Button>
              <Button onClick={() => handleResolve("resolved")}>
                <Check className="h-4 w-4 mr-2" /> Confirm Resolved
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#9AA6B2] flex items-center">
                <Activity className="h-4 w-4 mr-2" /> Spatial Context
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RoomSchematic />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="border-b border-[#2A313B] pb-4">
              <CardTitle className="text-base">Resolution Notes</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <textarea 
                className="w-full bg-[#0A0C0F] border border-[#2A313B] rounded-md p-3 text-sm text-[#EDF1F5] focus:outline-none focus:ring-1 focus:ring-[#5FA8E0] min-h-[100px] placeholder:text-[#6B7684]"
                placeholder="Add audit notes for compliance..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={flag.status !== "open"}
              />
              {flag.status === "open" && (
                <div className="mt-4 flex justify-end">
                  <Button variant="outline" size="sm">Save Note</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4 border-b border-[#2A313B]">
              <CardTitle className="text-base">Detection Metadata</CardTitle>
            </CardHeader>
            <CardContent className="pt-5 space-y-4">
              <div>
                <p className="text-xs text-[#6B7684] uppercase tracking-wider mb-1">Source Sensor</p>
                <div className="flex items-center text-sm font-medium text-[#EDF1F5]">
                  <BrainCircuit className="h-4 w-4 text-[#5FA8E0] mr-2" />
                  {flag.detectionType}
                </div>
              </div>
              <div>
                <p className="text-xs text-[#6B7684] uppercase tracking-wider mb-1">Model Confidence</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-[#181D25] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#5FA8E0] rounded-full" 
                      style={{ width: `${flag.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-mono text-[#EDF1F5]">{(flag.confidence * 100).toFixed(1)}%</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-[#6B7684] uppercase tracking-wider mb-1">Flag ID</p>
                <p className="text-sm font-mono text-[#9AA6B2]">{flag.id.toUpperCase()}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4 border-b border-[#2A313B]">
              <CardTitle className="text-base flex items-center">
                <Clock className="h-4 w-4 mr-2 text-[#9AA6B2]" /> Event Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-[#2A313B]">
                {flag.timeline.map((event, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[30px] top-1.5 h-3 w-3 rounded-full bg-[#181D25] border-2 border-[#5FA8E0]" />
                    <p className="text-xs font-mono text-[#6B7684] mb-1">{event.time.toLocaleTimeString()}</p>
                    <p className="text-sm text-[#EDF1F5]">{event.event}</p>
                  </div>
                ))}
                <div className="relative">
                  <div className="absolute -left-[30px] top-1.5 h-3 w-3 rounded-full bg-[#E0654F]" />
                  <p className="text-xs font-mono text-[#6B7684] mb-1">{flag.timestamp.toLocaleTimeString()}</p>
                  <p className="text-sm text-[#E0654F] font-medium">Flag created</p>
                </div>
                {flag.status !== 'open' && (
                  <div className="relative">
                    <div className="absolute -left-[30px] top-1.5 h-3 w-3 rounded-full bg-[#5FBE8D]" />
                    <p className="text-xs font-mono text-[#6B7684] mb-1">System Current</p>
                    <p className="text-sm text-[#5FBE8D] font-medium">
                      {flag.status === 'resolved' ? 'Flag resolved' : 'Marked false positive'}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
