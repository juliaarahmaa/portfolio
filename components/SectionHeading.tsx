type SectionHeadingProps = {
  id: string;
  index: string;
  title: string;
  description?: string;
};

export function SectionHeading({ id, index, title, description }: SectionHeadingProps) {
  return (
    <header>
      <h2 id={id}>
        <span className="visually-hidden">{index} </span>
        {title}
      </h2>
      {description && <p>{description}</p>}
    </header>
  );
}
