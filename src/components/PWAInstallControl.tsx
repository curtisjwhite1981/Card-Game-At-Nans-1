import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className={`touch-target inline-flex items-center gap-2 rounded-lg bg-[#1B3B2B] text-[#F6EFE2] font-medium whitespace-nowrap shrink-0 hover:bg-[#28523D] transition-colors ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Install app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`touch-target inline-flex items-center gap-2 rounded-lg border border-[#3B261B]/25 bg-[#FCF8EE] text-[#241913] font-medium whitespace-nowrap shrink-0 hover:bg-[#EFE4CE] transition-colors ${
            compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
          }`}
        >
          <Share className="w-4 h-4" aria-hidden="true" />
          Add to Home Screen
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-md rounded-xl bg-[#FCF8EE] border border-[#3B261B]/20 p-6 shadow-xl text-[#241913]">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-xl font-semibold">
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="touch-target inline-flex items-center justify-center rounded-lg hover:bg-[#3B261B]/10"
                  aria-label="Close installation instructions"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#5D4A3C]">
                04 Card Game At Nans is a web app you can save right on your iPad or iPhone home
                screen for full-screen offline play. It is not an App Store download.
              </p>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed list-decimal list-inside">
                <li>
                  Tap the <strong>Share</strong> button in the Safari toolbar.
                </li>
                <li>
                  Scroll down and choose <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Confirm the name <strong>04 Card Game At Nans</strong> and tap{' '}
                  <strong>Add</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="touch-target mt-6 w-full rounded-lg bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-[#F6EFE2] hover:bg-[#28523D] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-[#3B261B] text-[#F6EFE2] px-3.5 py-2 text-xs font-medium shadow-lg border border-[#D8B67A]/30"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E8B86D]" aria-hidden="true" />
      <span>Offline — playing from saved copy</span>
    </div>
  );
};
