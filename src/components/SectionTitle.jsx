export default function SectionTitle({ no, jp, children }) {
  return (
    <h2 className="title">
      <span className="title__no" aria-hidden="true">
        {no}
      </span>
      <span className="title__text">{children}</span>
      <span className="title__jp" aria-hidden="true">
        {jp}
      </span>
    </h2>
  );
}
