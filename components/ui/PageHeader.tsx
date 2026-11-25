export function PageHeader({ title, text }: { title: string; text?: string }) {
  return (
    <div className="bg-cacau pb-16 pt-36 text-nata">
      <div className="container-cb">
        <h1 className="text-[clamp(2.6rem,6vw,4.5rem)] leading-[1.02]">{title}</h1>
        {text && <p className="mt-4 max-w-[55ch] text-lg text-nata/75">{text}</p>}
      </div>
    </div>
  );
}
