"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[LungLens AppError]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg items-center justify-center py-12">
      <Card className="w-full border-destructive/30">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" aria-hidden />
            <CardTitle className="text-lg">Something went wrong</CardTitle>
          </div>
          <CardDescription>
            An unexpected error interrupted this page. Your uploaded image is not stored on our
            servers—you can safely retry or start a fresh upload.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button type="button" onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden />
            Try again
          </Button>
          <Button variant="outline" asChild>
            <Link href="/upload">Go to Upload</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
