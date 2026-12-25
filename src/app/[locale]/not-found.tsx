import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <main className="content">
      <h1>Page not found.</h1>
      <Link href="/en">Back to AIWA</Link>
    </main>
  );
}
