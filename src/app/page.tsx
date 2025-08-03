
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MonitorPlay, X, AlertTriangle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const isMirroring = !!stream;
  const [showPermissionsHint, setShowPermissionsHint] = useState(false);

  useEffect(() => {
    // Check if running in an iframe, which is common for dev environments like this one.
    if (window.self !== window.top) {
      setShowPermissionsHint(true);
    }
  }, []);

  const handleStopMirroring = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }

    if (stream) {
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.onended = handleStopMirroring;
        }
    }
    
    // The return function of a useEffect hook is the cleanup function.
    return () => {
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.onended = null;
            }
        }
    }

  }, [stream]);

  const handleStartMirroring = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "window" as const,
        },
        audio: true,
      });
      setShowPermissionsHint(false); // Hide hint on success
      setStream(displayStream);
    } catch (err) {
      if (err instanceof Error) {
        const errorMessage = err.name === 'NotAllowedError'
          ? 'Permission to share your window was denied.'
          : `Could not start mirror: ${err.message}`;

        toast({
          variant: "destructive",
          title: "Error",
          description: errorMessage,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "An unknown error occurred while trying to start the mirror.",
        });
      }
      console.error("Error starting display capture:", err);
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground p-4">
      {!isMirroring ? (
        <div className="flex flex-col items-center justify-center text-center w-full">
            {showPermissionsHint && (
              <Alert variant="default" className="max-w-md mb-4 border-yellow-500/50 text-yellow-700 dark:border-yellow-500/50 dark:text-yellow-400 [&>svg]:text-yellow-600 dark:[&>svg]:text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Developer Environment Tip</AlertTitle>
                <AlertDescription>
                  This preview runs in a sandboxed environment. You may need to manually allow "display-capture" for this site in your browser's settings if the permission prompt doesn't appear.
                </AlertDescription>
              </Alert>
            )}
            <Card className="w-full max-w-md animate-fade-in shadow-xl dark:shadow-primary/10">
                <CardHeader>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-app-window-mac"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01"/></svg>
                    </div>
                    <CardTitle className="text-3xl font-headline">ParrotView</CardTitle>
                    <CardDescription className="text-muted-foreground pt-2">
                        Share just one application window in your Google Meet call—privately and without extra software.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 pt-2">
                    <Button onClick={handleStartMirroring} size="lg" className="w-full animate-pulse">
                        <MonitorPlay className="mr-2 h-5 w-5" />
                        Start Mirror
                    </Button>
                     <div className="text-xs text-muted-foreground mt-4 space-y-1.5 text-left bg-muted/50 p-3 rounded-md border">
                        <p className="font-semibold">How to share in Google Meet:</p>
                        <p>1. Click "Start Mirror" above and choose a window.</p>
                        <p>2. In Meet, click "Present now" &gt; "A tab".</p>
                        <p>3. Select the "ParrotView" tab &amp; enable "Share tab audio".</p>
                    </div>
                </CardContent>
            </Card>
        </div>
      ) : (
        <div className="relative h-screen w-screen bg-black flex items-center justify-center animate-fade-in">
            <video ref={videoRef} autoPlay playsInline controls className="h-full w-full object-contain" />

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 p-3 bg-card/80 rounded-lg backdrop-blur-sm border shadow-2xl">
                <div className="flex items-center gap-2 text-card-foreground">
                    <div className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </div>
                    <span className="text-sm font-medium">Mirroring Active</span>
                </div>
                <Button onClick={handleStopMirroring} variant="destructive" size="sm">
                    <X className="mr-1.5 h-4 w-4" />
                    Stop
                </Button>
            </div>
        </div>
      )}
    </main>
  );
}
