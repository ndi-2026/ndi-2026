// Carte : un bloc encadré, avec un titre facultatif.
// <Card title="Score">42 points</Card>
export default function Card({ title, children, as: Tag = 'section', headingLevel = 2 }) {
  const Heading = `h${headingLevel}`;
  return (
    <Tag className="card">
      {title && <Heading className="card-title">{title}</Heading>}
      {children}
    </Tag>
  );
}
