/** A real screenshot of a project, in a plain browser frame. */
export function Screenshot({ src, title, host, eager = false, className = "" }: { src: string; title: string; host?: string; eager?: boolean; className?: string }) {
  return (
    <figure className={`overflow-hidden rounded-[16px] border border-veil/15 bg-[#23260f] shadow-[0_30px_60px_-30px_rgba(31,34,15,0.75)] ${className}`}>
      <div aria-hidden className="flex h-8 items-center gap-1.5 px-3.5">
        <span className="size-2 rounded-full bg-white/25" />
        <span className="size-2 rounded-full bg-white/25" />
        <span className="size-2 rounded-full bg-white/25" />
        {host && <span className="ml-2 truncate text-[11.5px] text-white/60">{host}</span>}
      </div>
      <img src={src} alt={`${title} running in the browser`} width={1280} height={800} loading={eager ? "eager" : "lazy"} decoding="async" className="block aspect-[16/10] w-full object-cover object-top" />
    </figure>
  );
}
