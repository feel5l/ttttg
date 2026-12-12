import type { Hotspot } from '@/data/lessons';

/** Camera goal that looks at a hotspot from the side its surface faces. */
export function spotCamera(spot: Hotspot) {
  const [x, y, z] = spot.position.split(/\s+/).map(Number);
  const [nx, ny, nz] = spot.normal.split(/\s+/).map(Number);
  const theta = Math.atan2(nx, nz) * 180 / Math.PI;
  // Keep the camera between 25° and 100° from the top so it never dives under the ground.
  const phi = Math.min(100, Math.max(25, Math.acos(Math.max(-1, Math.min(1, ny))) * 180 / Math.PI));
  return { target: `${x}m ${y}m ${z}m`, orbit: `${theta.toFixed(1)}deg ${phi.toFixed(1)}deg 70%` };
}
