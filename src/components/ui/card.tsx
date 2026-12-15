import type * as React from "react";

import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-hairline bg-card text-card-foreground rounded-xl border",
        className
      )}
      data-slot="card"
      {...props}
    />
  );
}

export { Card };
