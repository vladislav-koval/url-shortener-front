// Заголовок секции главной: H2 по центру + необязательное описание.
export function SectionHeading({
  id,
  title,
  description,
}: {
  id?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
      <h2
        id={id}
        className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-balance text-base text-muted">{description}</p>
      )}
    </div>
  );
}
