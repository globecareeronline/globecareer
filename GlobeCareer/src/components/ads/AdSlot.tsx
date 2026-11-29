import React, { useEffect, useState } from 'react';

interface AdSlotProps {
  placement: 'home_bottom' | 'guide_sidebar' | 'footer_top';
  format?: 'horizontal' | 'rectangle';
  className?: string;
}

/**
 * Ad configuration.
 *
 * Both values must come from the environment; neither is ever hard-coded.
 *  - VITE_ADSENSE_CLIENT_ID: the publisher ID, e.g. ca-pub-0000000000000000
 *  - VITE_ADSENSE_SLOT_ID:   the numeric ad unit created in AdSense
 *
 * There is no default slot. A placeholder unit ID such as 1234567890 is not a
 * real ad unit: requesting it produces a policy-violating, unsold container on
 * a live page, so this component refuses to render until both values are
 * present and well formed. Advertising has not been approved for this site, so
 * the correct current behaviour is that this renders nothing at all.
 */
const PUBLISHER_PATTERN = /^ca-pub-\d{16}$/;
const SLOT_PATTERN = /^\d{6,20}$/;

function readConfig(): { publisherId: string; slotId: string } | null {
  const env = ((import.meta as any).env || {}) as Record<string, string | undefined>;
  const publisherId = (env.VITE_ADSENSE_CLIENT_ID || '').trim();
  const slotId = (env.VITE_ADSENSE_SLOT_ID || '').trim();
  if (!PUBLISHER_PATTERN.test(publisherId) || !SLOT_PATTERN.test(slotId)) return null;
  return { publisherId, slotId };
}

/**
 * AdSlot Component for Google AdSense readiness.
 * - Collapses completely (zero height, no markup, no request) unless a real
 *   publisher ID and a real ad-unit ID are configured.
 * - Never renders a placeholder ad unit or fires a request for one.
 * - Labelled "Advertisement" without styling that could be mistaken for a
 *   tool control.
 * - Never placed inside or obstructing the builder, an editor, a download
 *   control or navigation.
 */
export const AdSlot: React.FC<AdSlotProps> = ({
  placement,
  format = 'horizontal',
  className = '',
}) => {
  const [config, setConfig] = useState<{ publisherId: string; slotId: string } | null>(null);

  useEffect(() => {
    const resolved = readConfig();
    setConfig(resolved);
    if (!resolved) return;
    try {
      const w = window as any;
      if (w.adsbygoogle) (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      // A blocked or unavailable ad script must never break the page.
    }
  }, [placement]);

  // Unconfigured: no container, no reserved height, no layout shift later.
  if (!config) {
    return null;
  }

  return (
    <div
      className={`my-8 mx-auto w-full max-w-4xl px-4 text-center overflow-hidden transition-all duration-200 ${className}`}
      data-ad-placement={placement}
    >
      <div className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 dark:text-neutral-500 mb-1.5 select-none">
        Advertisement
      </div>
      <div className="bg-neutral-100/70 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 min-h-[90px] flex items-center justify-center">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', minHeight: format === 'horizontal' ? '90px' : '250px' }}
          data-ad-client={config.publisherId}
          data-ad-slot={config.slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
};
