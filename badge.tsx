import * as React from "react"
import { cn } from "../../lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "critical" | "high" | "medium" | "low" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "border-transparent bg-[#181D25] text-[#EDF1F5]",
    critical: "border-transparent bg-[#E0654F]/20 text-[#E0654F]",
    high: "border-transparent bg-[#E0A94F]/20 text-[#E0A94F]",
    medium: "border-transparent bg-[#5FA8E0]/20 text-[#5FA8E0]",
    low: "border-transparent bg-[#5FBE8D]/20 text-[#5FBE8D]",
    outline: "text-[#EDF1F5] border-[#2A313B]",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#5FA8E0] focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
