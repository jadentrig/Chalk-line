import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="wrap page">
      <h1>That page is not on the cut list.</h1>
      <p>
        The note you asked for is not here. The public notes are on the <Link href="/">home page</Link>.
      </p>
    </main>
  );
}
