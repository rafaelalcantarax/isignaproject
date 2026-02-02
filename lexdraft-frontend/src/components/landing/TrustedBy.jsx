import { landingContent } from "../../data/landing";

export default function TrustedBy() {
  const { trustedBy } = landingContent;

  return (
    <section className="border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="text-center text-sm text-slate-400">
          {trustedBy.title}
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {trustedBy.items.map((item) => (
            <div
              key={item}
              className="rounded-full border border-slate-800 bg-slate-900/40 px-4 py-2 text-sm text-slate-200"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
