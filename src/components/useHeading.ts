// The way the top of the device points, in degrees clockwise from north, read from its compass.
// Off until `start` is called: iOS only hands out the compass after a tap and a permission prompt.
import { useEffect, useState } from 'preact/hooks';

export type HeadingState = 'off' | 'waiting' | 'on' | 'denied' | 'unsupported';

type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };
type Permission = { requestPermission?: () => Promise<'granted' | 'denied'> };

const norm = (deg: number) => ((deg % 360) + 360) % 360;

// null when the event carries no heading tied to north
function headingOf(e: CompassEvent): number | null {
  const turned = screen.orientation?.angle ?? 0; // the page turned with the device, the sensor did not
  if (typeof e.webkitCompassHeading === 'number') return norm(e.webkitCompassHeading + turned); // Safari
  if (e.absolute && e.alpha != null) return norm(360 - e.alpha + turned); // alpha runs counter-clockwise
  return null;
}

export function useHeading() {
  const [state, setState] = useState<HeadingState>('off');
  const [heading, setHeading] = useState<number | null>(null);
  const listening = state === 'waiting' || state === 'on';

  useEffect(() => {
    if (!listening) return;
    const on = (e: Event) => {
      const h = headingOf(e as CompassEvent);
      if (h == null) return;
      setHeading(Math.round(h) % 360); // whole degrees: enough for the eye, and few renders
      setState('on');
    };
    // Chrome sends north-based readings on its own event; Safari puts them on the plain one
    window.addEventListener('deviceorientationabsolute', on);
    window.addEventListener('deviceorientation', on);
    return () => {
      window.removeEventListener('deviceorientationabsolute', on);
      window.removeEventListener('deviceorientation', on);
    };
  }, [listening]);

  async function start() {
    if (typeof DeviceOrientationEvent === 'undefined') return setState('unsupported');
    const ask = (DeviceOrientationEvent as unknown as Permission).requestPermission;
    if (ask) {
      try {
        if ((await ask()) !== 'granted') return setState('denied');
      } catch {
        return setState('denied');
      }
    }
    setState('waiting');
  }

  function stop() {
    setState('off');
    setHeading(null);
  }

  return { state, heading: listening ? heading : null, start, stop };
}
