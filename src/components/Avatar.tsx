/* Profile photo, or initials when no photo was uploaded. */
export default function Avatar({ name, photo, size = 48 }: { name: string; photo?: string; size?: number }) {
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '?';

  if (photo?.startsWith('data:')) {
    return (
      <img
        src={photo}
        alt={name}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full object-cover ring-2 ring-panel"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className="grid shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent-strong ring-2 ring-panel"
    >
      {initials}
    </div>
  );
}
