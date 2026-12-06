"use client";

import { useEffect, useRef, useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function DownloadApp() {
  const prompt = useRef<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState("");

  useEffect(() => {
    const mode = window.matchMedia("(display-mode: standalone)");
    const sync = () => setInstalled(mode.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const ready = (event: Event) => {
      event.preventDefault();
      prompt.current = event as InstallPrompt;
      setHelp("");
    };
    const done = () => { prompt.current = null; setInstalled(true); setHelp(""); };
    sync();
    mode.addEventListener("change", sync);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(console.error);
    }
    return () => {
      mode.removeEventListener("change", sync);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  async function download() {
    const pending = prompt.current;
    if (pending) {
      prompt.current = null;
      try {
        await pending.prompt();
        await pending.userChoice;
        return;
      } catch { /* Fall back to browser instructions. */ }
    }
    const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setHelp(current => current ? "" : appleMobile
      ? "In Safari, tap Share, then Add to Home Screen."
      : "Open your browser menu and choose Install app or Add to Home screen. If missing, try Chrome or Edge.");
  }

  if (installed) return null;
  return (
    <div className="relative">
      <Button variant="outline" size="lg" aria-label="Download RewindDays" onClick={download}>
        <RiDownloadLine aria-hidden="true" /> Download
      </Button>
      {help && <p role="status" className="absolute right-0 top-full mt-2 w-48 rounded-md border bg-background p-3 text-xs shadow-lg">{help}</p>}
    </div>
  );
}
