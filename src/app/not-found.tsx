import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg items-center justify-center py-12">
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileQuestion className="h-5 w-5" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-wider">404</span>
          </div>
          <CardTitle className="text-lg">Page not found</CardTitle>
          <CardDescription>
            The LungLens page you are looking for does not exist or may have moved.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Back to Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/upload">Upload an X-ray</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
