import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ padding: "80px 5%", fontFamily: "sans-serif" }}>
      <h1>Page not found.</h1>
      <Link href="/en">Back to AIWA</Link>
    </main>
  );
}
