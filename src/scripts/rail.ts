// Each map lists a route from the station on the west to the dock on the east.
export const routes = [
  [5, 6, 7, 8, 9],
  [5, 6, 1, 2, 3, 8, 9],
  [5, 10, 11, 6, 1, 2, 7, 12, 13, 14, 9],
];
export const sides = ['north', 'east', 'south', 'west'];
// Bits in clockwise order: north, east, south, west.
export function rotate(track: number) {
  return ((track << 1) & 15) | (track >> 3);
}
export function board(level: number) {
  const path = routes[level];
  const offsets = [-5, 1, 5, -1];
  return Array.from({length: 15}, (_, i) => {
    const at = path.indexOf(i);
    if (at < 0) return 0;
    const from = path[at - 1] ?? 4;
    const to = path[at + 1] ?? 10;
    let track = (1 << offsets.indexOf(from - i)) | (1 << offsets.indexOf(to - i));
    for (let turn = 0; turn < (at + level) % 3; turn++) track = rotate(track);
    return track;
  });
}
export function trace(tracks: number[]) {
  const connected = [];
  let i = 5;
  let entry = 8;
  while (tracks[i] & entry) {
    connected.push(i);
    const exit = tracks[i] ^ entry;
    if (i === 9 && exit === 2) return { connected, delivered: true };
    if ((exit === 2 && i % 5 === 4) || (exit === 8 && i % 5 === 0)) break;
    i += [-5, 1, 5, -1][Math.log2(exit)];
    entry = rotate(rotate(exit));
  }
  return { connected, delivered: false };
}
