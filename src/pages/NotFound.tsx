import { Link } from "react-router";
import { useTitle } from "@/lib/use-title";

export function NotFound() {
  useTitle("Page not found");
  return (
    <section className="glass mx-auto mt-24 max-w-xl rounded-panel p-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">There’s nothing at this address</h1>
      <p className="mt-3 text-mist">It may have been renamed or made private on GitHub.</p>
      <Link to="/#work" className="mt-6 inline-block rounded-full bg-accent px-4 py-2 text-[14px] font-semibold text-on-accent">
        See all projects
      </Link>
    </section>
  );
}
