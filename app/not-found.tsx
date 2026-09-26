import Link from "next/link";

export default function NotFound() {
  return (
    <main className="simple-page">
      <p className="eyebrow">404</p>
      <h1>That page is not in the model.</h1>
      <Link className="text-link" href="/">Return to the calculator</Link>
    </main>
  );
}
