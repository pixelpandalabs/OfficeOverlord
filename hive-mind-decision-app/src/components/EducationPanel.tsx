import { useState } from 'react';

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

const tips = [
  'Small recurring contributions matter more than perfect timing when you are building the habit.',
  'If an investment makes you want to check it every hour, the position may be too large for your comfort.',
  'A watch decision is still useful. It means the idea needs better evidence before dollars move.',
  'Broad ETFs can reduce single-company risk while your account is still small.',
  'Before buying, ask what would make you sell or stop adding to the position.',
];

export default function EducationPanel() {
  const [tipIndex, setTipIndex] = useState(0);
  const nextTip = () => setTipIndex((current) => (current + 1) % tips.length);

  return (
    <section className="panel education-panel" aria-labelledby="education-heading">
      <div className="section-heading">
        <p className="eyebrow">Learn</p>
        <h2 id="education-heading">Beginner notes</h2>
      </div>

      <article className="tip-card">
        <p className="eyebrow">Tip</p>
        <p data-testid="active-tip">{tips[tipIndex]}</p>
        <button data-testid="new-tip-button" onClick={nextTip} type="button">
          New tip
        </button>
      </article>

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
