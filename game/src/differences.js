// The ten differences in each room: panel-local centres, hit radii and labels.
export const DIFFERENCES = [
  // Room 1 — The Moonlit Greenhouse (panel A on the left, panel B on the right)
  [
    { id: 0, x: 281, y: 101, r: 40, label: 'moon crescent vs full' },
    { id: 1, x: 460, y: 168, r: 30, label: 'jar lid colour' },
    { id: 2, x: 79, y: 156, r: 34, label: 'hanging leaf cluster' },
    { id: 3, x: 158, y: 498, r: 38, label: 'watering-can spout' },
    { id: 4, x: 418, y: 430, r: 34, label: "Mochi's tail" },
    { id: 5, x: 356, y: 292, r: 28, label: 'butterfly' },
    { id: 6, x: 88, y: 508, r: 38, label: 'monstera pot pattern' },
    { id: 7, x: 214, y: 402, r: 30, label: 'teacup handle side' },
    { id: 8, x: 281, y: 542, r: 44, label: 'rug diamonds' },
    { id: 9, x: 446, y: 332, r: 28, label: 'one firefly fewer' },
  ],
  // Room 2 — The Night Market
  [
    { id: 0, x: 280, y: 98, r: 34, label: 'one lantern unlit' },
    { id: 1, x: 280, y: 282, r: 42, label: 'NOODLES sign spelling' },
    { id: 2, x: 138, y: 392, r: 36, label: 'teapot spout direction' },
    { id: 3, x: 432, y: 402, r: 38, label: 'two fish vs one' },
    { id: 4, x: 146, y: 512, r: 40, label: 'oranges count' },
    { id: 5, x: 280, y: 386, r: 32, label: "Mochi's collar bell" },
    { id: 6, x: 300, y: 232, r: 30, label: 'awning stripe colour' },
    { id: 7, x: 205, y: 338, r: 32, label: 'steam curl missing' },
    { id: 8, x: 482, y: 472, r: 34, label: 'coin stack taller' },
    { id: 9, x: 280, y: 548, r: 44, label: 'moon reflection in puddle' },
  ],
  // Room 3 — The Clockwork Observatory
  [
    { id: 0, x: 112, y: 132, r: 46, label: 'clock hands' },
    { id: 1, x: 185, y: 215, r: 36, label: 'gear tooth missing' },
    { id: 2, x: 416, y: 112, r: 30, label: 'constellation star missing' },
    { id: 3, x: 302, y: 318, r: 42, label: 'telescope tilt' },
    { id: 4, x: 472, y: 332, r: 34, label: 'owl winking' },
    { id: 5, x: 392, y: 478, r: 34, label: 'ink pot tipped' },
    { id: 6, x: 488, y: 430, r: 32, label: 'book spine colour' },
    { id: 7, x: 252, y: 128, r: 36, label: "Saturn's ring" },
    { id: 8, x: 138, y: 436, r: 38, label: "Mochi's eye colour" },
    { id: 9, x: 280, y: 546, r: 44, label: 'rug fringe count' },
  ],
];

export function getDifferences(roomIndex) {
  return DIFFERENCES[roomIndex] ?? DIFFERENCES[0];
}

export function hitTestDifferences(roomIndex, localX, localY, foundIds) {
  const found = foundIds instanceof Set ? foundIds : new Set(foundIds);
  let best = null;
  let bestDist = Infinity;
  for (const diff of getDifferences(roomIndex)) {
    if (found.has(diff.id)) continue;
    const dx = localX - diff.x;
    const dy = localY - diff.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const radius = Math.max(diff.r, 30);
    if (dist <= radius && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

export function unfoundDifferences(roomIndex, foundIds) {
  const found = foundIds instanceof Set ? foundIds : new Set(foundIds);
  return getDifferences(roomIndex).filter((diff) => !found.has(diff.id));
}

export function differenceById(roomIndex, id) {
  return getDifferences(roomIndex).find((diff) => diff.id === id) ?? null;
}
