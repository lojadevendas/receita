import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container-cb flex min-h-[70vh] flex-col items-start justify-center pt-24">
      <h1 className="text-5xl">Esta página não está no menu.</h1>
      <p className="lead mt-4">O endereço pode ter mudado. Veja os eBooks disponíveis.</p>
      <Link href="/ebooks" className="btn-primary mt-8">Ver eBooks</Link>
    </section>
  );
}
