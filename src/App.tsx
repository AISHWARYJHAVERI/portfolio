import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Nav } from "./components/nav";
import { DataProvider } from "./data";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { ProjectPage } from "./pages/ProjectPage";
import { StatusPage } from "./pages/StatusPage";

/** New page: start at the top, or at the #section the link points to. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const lastPath = useRef(pathname);
  useEffect(() => {
    // Arriving from another page jumps straight to the section; within a page it scrolls smoothly.
    const behavior: ScrollBehavior = lastPath.current === pathname ? "smooth" : "instant";
    lastPath.current = pathname;
    if (!hash) {
      if (behavior === "instant") window.scrollTo({ top: 0, behavior });
      return;
    }
    // The section may render a moment later, once data.json has loaded.
    let tries = 0;
    const find = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior });
      else if (tries++ < 40) frame = requestAnimationFrame(find);
    };
    let frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
    // key changes on every click, so tapping "Work" twice scrolls back to it.
  }, [pathname, hash, key]);
  return null;
}

function Loading() {
  return (
    <div className="grid gap-10 pt-24 lg:grid-cols-[1.25fr_1fr]" aria-busy>
      <div className="grid gap-5">
        <div className="h-40 w-3/4 rounded-3xl bg-veil/5" />
        <div className="h-6 w-1/2 rounded-full bg-veil/5" />
        <div className="h-20 w-full rounded-2xl bg-veil/5" />
      </div>
      <div className="glass h-80 rounded-panel" />
    </div>
  );
}

function LoadError({ message }: { message: string }) {
  return (
    <section role="alert" className="glass issue-high mx-auto mt-24 max-w-xl rounded-panel border-l-4 p-8">
      <p className="text-[13px] font-semibold text-alarm">High priority · Data</p>
      <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">The project data didn’t load</h1>
      <p className="mt-3 text-mist">{message}</p>
      <p className="mt-4 text-[14.5px] text-body">
        Reload the page. If you run this locally, run <code className="rounded bg-veil/10 px-1.5 py-0.5">npm run sync</code> first so
        data/db.json exists.
      </p>
    </section>
  );
}

export function App() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="backdrop-grain" />
      </div>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        Skip to content
      </a>
      <ScrollManager />
      <Nav />
      <main id="main" className="mx-auto w-full max-w-[1180px] px-5 pb-24 sm:px-8">
        <DataProvider fallback={<Loading />} error={(m) => <LoadError message={m} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/status" element={<StatusPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </DataProvider>
      </main>
      <footer className="mx-auto max-w-[1180px] px-5 pb-12 text-sm text-fog sm:px-8">
        Built with React and a small JSON database. Project data comes from GitHub, and your browser checks each live site when the page opens.
      </footer>
    </>
  );
}
