"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Cpu, FileText, Settings } from "lucide-react";
import { cn } from "../lib/utils";

const navigation = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Hardware Fleet", href: "/hardware", icon: Cpu },
  { name: "Reports & Audit Log", href: "/reports", icon: FileText },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col bg-[#12161C] border-r border-[#2A313B]">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-[#2A313B]">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-[#5FA8E0] flex items-center justify-center">
            <span className="text-[#0A0C0F] font-bold text-xs">A</span>
          </div>
          <span className="text-[#EDF1F5] font-semibold tracking-tight">Attend OS</span>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto pt-6 px-3">
        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  isActive
                    ? "bg-[#181D25] text-[#5FA8E0]"
                    : "text-[#9AA6B2] hover:bg-[#181D25]/50 hover:text-[#EDF1F5]",
                  "group flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors"
                )}
              >
                <item.icon
                  className={cn(
                    isActive ? "text-[#5FA8E0]" : "text-[#6B7684] group-hover:text-[#9AA6B2]",
                    "mr-3 h-5 w-5 shrink-0 transition-colors"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#2A313B]">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="h-8 w-8 rounded-full bg-[#181D25] border border-[#2A313B] flex items-center justify-center">
            <Settings className="h-4 w-4 text-[#9AA6B2]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#EDF1F5]">Operations Team</span>
            <span className="text-xs text-[#6B7684]">Central Command</span>
          </div>
        </div>
      </div>
    </div>
  );
}
