const COLORS = ['#ff8a3d', '#ffd54a', '#3ddbc0', '#5df29a', '#ff7a7f', '#b69cff'];

/** Letusan confetti kotak pixel. Dimainkan satu kali lewat CSS saat komponen tampil. */
export default function Confetti({ count = 16 }: { count?: number }) {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 36 + ((i * 17) % 34);
        return (
          <i
            key={i}
            style={
              {
                '--dx': `${Math.round(Math.cos(angle) * dist)}px`,
                '--dy': `${Math.round(Math.sin(angle) * dist - 18)}px`,
                background: COLORS[i % COLORS.length],
                animationDelay: `${(i % 4) * 30}ms`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
