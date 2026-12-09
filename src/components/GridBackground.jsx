const LINE_POSITIONS = ['16.6667%', '33.3333%', '50%', '66.6667%', '83.3333%'];

export default function GridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {LINE_POSITIONS.map(left => (
        <span
          key={left}
          style={{ left, backgroundColor: 'rgba(255, 255, 255, 0.06)' }}
          className="absolute top-0 bottom-0 w-px -translate-x-1/2"
        />
      ))}
    </div>
  );
}
