import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Frown } from "lucide-react";

const UnauthorizedPage = () => {
  return (
    <div className="flex-center min-h-screen">
      <div className="text-center space-y-4">
        <Frown className="h-16 w-16 mx-auto text-muted-foreground" />
        <h1 className="h1-bold">Unauthorized Access</h1>
        <p className="text-muted-foreground">You do not have permission to access this page.</p>
        <Button asChild>
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
