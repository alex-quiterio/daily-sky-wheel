// Compass directions, and turning a drawn dial to follow the way the device points.
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export const compassOf = (deg: number) => COMPASS[Math.round(deg / 45) % 8];

// how far `bearing` lies from `heading`: -180..180, positive to the right
export const offset = (bearing: number, heading: number) => ((bearing - heading + 540) % 360) - 180;

// Where a bearing lies for someone facing `heading`: ahead, behind, or so many degrees to a side
export function turnTo(bearing: number, heading: number) {
  const off = offset(bearing, heading),
    deg = Math.round(Math.abs(off));
  if (deg <= 3) return 'straight ahead';
  if (deg >= 177) return 'right behind you';
  return `${deg}° to your ${off > 0 ? 'right' : 'left'}`;
}

// Turn a compass drawing so that the way the device points is at the top; `heading` null puts north back up.
// The drawing keeps all that is tied to north in a `.dial` group around (c, c), marks what must stay
// upright `.dial-upright` (with x and y), and what shows the way the device points `.dial-facing`.
export function turnDial(svg: Element, heading: number | null, c: number) {
  const turn = heading == null ? 0 : -heading;
  svg.querySelector('.dial')?.setAttribute('transform', `rotate(${turn} ${c} ${c})`);
  svg.querySelectorAll('.dial-upright').forEach((t) => {
    t.setAttribute('transform', `rotate(${-turn} ${t.getAttribute('x')} ${t.getAttribute('y')})`);
  });
  svg.querySelector('.dial-facing')?.setAttribute('display', heading == null ? 'none' : 'inline');
}
