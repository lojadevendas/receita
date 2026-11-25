import { Reveal } from "./Reveal";

export function SectionHead({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <Reveal className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
      <div>
        <h2 className="h-section max-w-[18ch]">{title}</h2>
        {text && <p className="lead mt-4">{text}</p>}
      </div>
      {action}
    </Reveal>
  );
}
