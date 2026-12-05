// The button that makes a compass drawing follow the device, with what the compass has to say for itself.
import type { ComponentChildren } from 'preact';
import type { useHeading } from '#components/useHeading.ts';

export function HeadingControl({
  compass: { state, start, stop },
  children,
}: {
  compass: ReturnType<typeof useHeading>;
  children?: ComponentChildren; // what to say once a heading is known
}) {
  const following = state === 'waiting' || state === 'on';
  return (
    <div class="heading-control">
      {state === 'on' && <p aria-live="polite">{children}</p>}
      {state === 'waiting' && <p>Waiting for the compass. A device without one stays silent.</p>}
      {state === 'denied' && (
        <p>The browser refused access to the compass. Allow motion and orientation access for this site.</p>
      )}
      {state === 'unsupported' && <p>This browser gives no compass reading.</p>}
      {following && (
        <p class="heading-note">
          Hold the device flat. Its compass reads magnetic north, a few degrees from true north in most places, and
          metal nearby can pull it.
        </p>
      )}
      <button type="button" aria-pressed={following} onClick={following ? stop : start}>
        {following ? 'North up' : 'Follow my direction'}
      </button>
    </div>
  );
}
