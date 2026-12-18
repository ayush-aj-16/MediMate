// kind: taken | missed | due | upcoming. Always icon + word, never colour alone.
const ICONS = { taken: '✔', missed: '✘', due: '⏰', upcoming: '🕒' };

export default function StatusTag({ kind, children, icon, style }) {
  return (
    <span className={`status-tag ${kind}`} style={style}>
      {icon ?? ICONS[kind]} {children}
    </span>
  );
}
