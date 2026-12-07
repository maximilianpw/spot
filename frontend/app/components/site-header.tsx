import { Link } from "react-router";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center px-4">
        <Link to="/" className="font-heading text-lg font-semibold tracking-tight">
          SPOT
        </Link>
      </div>
    </header>
  );
}
