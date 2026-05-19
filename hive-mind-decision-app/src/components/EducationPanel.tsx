const lessons = [
  {
    title: 'ETF',
    body: 'An ETF is a basket of investments that trades like a stock. It can help a beginner buy broad exposure without choosing every individual company.',
  },
  {
    title: 'Position sizing',
    body: 'Position sizing means deciding how many dollars go into one holding. Smaller sizes can make volatile ideas easier to hold without letting one position dominate the whole portfolio.',
  },
  {
    title: 'ACATS',
    body: 'ACATS is the transfer system brokers use to move investments between accounts. It is useful when changing brokerages because many holdings can move without selling first.',
  },
];

export default function EducationPanel() {
  return (
    <section className="panel education-panel" aria-labelledby="education-heading">
      <div className="section-heading">
        <p className="eyebrow">Learn</p>
        <h2 id="education-heading">Beginner notes</h2>
      </div>

      <div className="lesson-list">
        {lessons.map((lesson) => (
          <details key={lesson.title}>
            <summary>{lesson.title}</summary>
            <p>{lesson.body}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
