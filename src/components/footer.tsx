import { FooterWordmark } from "@/components/footer-wordmark";
import { Logo } from "@/components/ui/logo";
import { APP_URL, FOOTER } from "@/content/site";

export function Footer() {
  return (
    <footer className="cv-auto relative overflow-hidden border-t border-line bg-surface">
      <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 pt-16 pb-10 sm:grid-cols-3 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)] 2xl:max-w-[88rem]">
        <div className="col-span-2 sm:col-span-3 md:col-span-1">
          <Logo size={36} className="text-lg" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">{FOOTER.blurb}</p>
        </div>
        {FOOTER.columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold text-ink-900">{col.title}</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-500">
              {col.links.map((l) => (
                <li key={l}>
                  <a
                    href={l === "FAQ" ? "#faq" : l === "Features" ? "#features" : APP_URL}
                    className="transition-colors hover:text-brand-500"
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Oversized animated wordmark */}
      <div className="relative mx-auto max-w-7xl px-5 pt-2 sm:px-8 2xl:max-w-[88rem]">
        <FooterWordmark />
      </div>

      <div className="relative border-t border-line px-5 py-6 text-center text-xs leading-relaxed text-slate-400">{FOOTER.legal}</div>
    </footer>
  );
}
