// The maroon string the beads sit on (vertical by default).
export default function Rail({ children, horizontal = false }) {
  return <div className={`rail ${horizontal ? 'h' : ''}`}>{children}</div>;
}
