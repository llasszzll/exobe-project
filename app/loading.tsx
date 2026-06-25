import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex-center min-h-screen">
      <div className="text-center">
        <Loader2 className="h-10 w-10 animate-spin text-exobe-red mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
