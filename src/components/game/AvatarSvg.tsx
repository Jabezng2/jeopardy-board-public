import { PIXEL_AVATARS, PIXEL_PALETTE } from "@/lib/avatars";

// One <path> per colour, built from horizontal runs. Separate 1×1 rects
// leave hairline seams between neighbours whenever the avatar is scaled
// or animated; merged runs share edges and stay solid.
function pathsFor(grid: string[]) {
  const byColor = new Map<string, string>();
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let len = 1;
      while (row[x + len] === ch) len++;
      if (PIXEL_PALETTE[ch]) {
        byColor.set(ch, (byColor.get(ch) ?? "") + `M${x} ${y}h${len}v1h-${len}z`);
      }
      x += len;
    }
  });
  return [...byColor.entries()];
}

export function AvatarSvg({ avatarId }: { avatarId: number }) {
  const avatar = PIXEL_AVATARS[avatarId] ?? PIXEL_AVATARS[0];
  const size = avatar.grid.length;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
      {pathsFor(avatar.grid).map(([ch, d]) => (
        <path key={ch} d={d} fill={PIXEL_PALETTE[ch]} />
      ))}
    </svg>
  );
}
