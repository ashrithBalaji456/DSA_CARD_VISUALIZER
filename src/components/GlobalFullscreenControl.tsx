import React, { useEffect, useState, useCallback } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

const FS_STORAGE_KEY = 'dsa_atlas_fullscreen';

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return doc.fullscreenElement || doc.webkitFullscreenElement || null;
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
}

async function requestDocFullscreen(): Promise<boolean> {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen();
      return true;
    }
    if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function exitDocFullscreen(): Promise<void> {
  const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
  try {
    if (doc.exitFullscreen && getFullscreenElement()) {
      await doc.exitFullscreen();
    } else if (doc.webkitExitFullscreen && getFullscreenElement()) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore errors when fullscreen was already dismissed by browser
  }
}

export function useGlobalFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => !!getFullscreenElement());
  const [wantsResume, setWantsResume] = useState<boolean>(false);
  const supported = isFullscreenSupported();

  const enterFullscreen = useCallback(async () => {
    try {
      sessionStorage.setItem(FS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const ok = await requestDocFullscreen();
    if (ok) {
      setIsFullscreen(true);
      setWantsResume(false);
    } else {
      setWantsResume(true);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      sessionStorage.setItem(FS_STORAGE_KEY, '0');
    } catch {
      // Ignore storage errors
    }
    setWantsResume(false);
    await exitDocFullscreen();
    setIsFullscreen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (getFullscreenElement()) {
      void exitFullscreen();
    } else {
      void enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen]);

  useEffect(() => {
    let unloading = false;
    const markUnloading = () => {
      unloading = true;
    };

    const syncState = () => {
      const active = !!getFullscreenElement();
      setIsFullscreen(active);
      if (active) {
        setWantsResume(false);
        try {
          sessionStorage.setItem(FS_STORAGE_KEY, '1');
        } catch {
          // Ignore storage errors
        }
      } else if (!unloading) {
        // User pressed Escape or clicked Exit Full Screen
        try {
          sessionStorage.setItem(FS_STORAGE_KEY, '0');
        } catch {
          // Ignore storage errors
        }
        setWantsResume(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
    window.addEventListener('beforeunload', markUnloading);
    window.addEventListener('pagehide', markUnloading);
    window.addEventListener('keydown', onKeyDown);

    // If navigating back from a standalone HTML visualizer that was in fullscreen,
    // attempt to resume and otherwise display a one-click Resume pill.
    try {
      if (supported && sessionStorage.getItem(FS_STORAGE_KEY) === '1' && !getFullscreenElement()) {
        void requestDocFullscreen().then((ok) => {
          if (ok) {
            setIsFullscreen(true);
            setWantsResume(false);
          } else {
            setWantsResume(true);
          }
        });
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      document.removeEventListener('fullscreenchange', syncState);
      document.removeEventListener('webkitfullscreenchange', syncState);
      window.removeEventListener('beforeunload', markUnloading);
      window.removeEventListener('pagehide', markUnloading);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [supported, toggleFullscreen]);

  return { isFullscreen, wantsResume, supported, enterFullscreen, exitFullscreen, toggleFullscreen };
}

export const HeaderFullscreenButton: React.FC = () => {
  const { isFullscreen, supported, toggleFullscreen } = useGlobalFullscreen();
  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition-all cursor-pointer active:scale-95 shrink-0 ${
        isFullscreen
          ? 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200 hover:bg-cyan-500/30 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
          : 'bg-white/[0.05] border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.09] hover:border-cyan-500/45'
      }`}
      title={isFullscreen ? 'Exit Full Screen (Esc or Alt+F)' : 'Enter Full Screen (Alt+F)'}
      aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
      aria-pressed={isFullscreen}
    >
      {isFullscreen ? (
        <Minimize2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
      ) : (
        <Maximize2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
      )}
      <span className="hidden 2xl:inline whitespace-nowrap">
        {isFullscreen ? 'Exit FS' : 'Full Screen'}
      </span>
    </button>
  );
};

export const FloatingFullscreenPill: React.FC = () => {
  const { isFullscreen, wantsResume, supported, enterFullscreen, exitFullscreen } = useGlobalFullscreen();
  if (!supported || (!isFullscreen && !wantsResume)) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex items-center gap-1.5">
      {isFullscreen ? (
        <button
          type="button"
          onClick={() => void exitFullscreen()}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-cyan-100 bg-[#0b1224]/92 border border-cyan-400/50 backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.6),0_0_16px_rgba(34,211,238,0.2)] hover:bg-cyan-500/20 hover:border-cyan-300 transition-all cursor-pointer active:scale-95"
          title="Exit Full Screen (Esc or Alt+F)"
          aria-label="Exit Full Screen"
        >
          <Minimize2 className="w-3.5 h-3.5 text-cyan-300" />
          <span>Exit Full Screen</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void enterFullscreen()}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-emerald-100 bg-[#0b1224]/92 border border-emerald-400/55 backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.6),0_0_16px_rgba(52,211,153,0.24)] hover:bg-emerald-500/20 hover:border-emerald-300 transition-all cursor-pointer active:scale-95"
          title="Resume Full Screen (Alt+F)"
          aria-label="Resume Full Screen"
        >
          <Maximize2 className="w-3.5 h-3.5 text-emerald-300" />
          <span>Resume Full Screen</span>
        </button>
      )}
    </div>
  );
};
