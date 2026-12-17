import Button from "./ui/Button";
import HomeIllustration from "./home/HomeIllustration";
import RadarShowcase from "./home/RadarShowcase";
import HomeGuide from "./home/HomeGuide";
import LegalNoticeLink from "./legal/LegalNotice";
import { useHomePage } from "../hooks/useHomePage";
import { useTranslation } from "react-i18next";

export default function HomePage({ onPlay }: { onPlay: () => void }) {
  const { t } = useTranslation("home");
  const { scene, drawAnotherScene } = useHomePage();

  return (
    <main className="relative min-h-svh overflow-hidden bg-[radial-gradient(circle_at_8%_12%,rgba(170,59,255,0.12),transparent_34%),radial-gradient(circle_at_92%_78%,rgba(34,197,94,0.12),transparent_35%),var(--page-bg)] p-6 text-(--gray-900) max-[760px]:px-4 max-[760px]:py-4.5">
      <div
        className="pointer-events-none absolute -top-52.5 left-1/4 size-80 rounded-full bg-[rgba(170,59,255,0.1)] opacity-[0.55] blur-xs"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-45 -bottom-42.5 size-80 rounded-full bg-[rgba(34,197,94,0.1)] opacity-[0.55] blur-xs"
        aria-hidden="true"
      />

      <div className="relative z-1 mx-auto w-full max-w-262.5">
        <header className="flex items-center justify-between gap-5 py-1 max-[430px]:items-start max-[430px]:flex-col max-[430px]:gap-1.5">
          <div className="inline-flex items-center gap-1 text-[2rem] font-extrabold tracking-[-0.03em]">
            <img className="size-12.5" src="/icons/logo.svg" alt="" />
            <span>Offliner</span>
          </div>
        </header>

        <section
          className="grid min-h-107.5 grid-cols-[minmax(0,1.03fr)_minmax(300px,0.97fr)] items-center gap-[clamp(28px,6vw,82px)] py-[56px_40px] max-[760px]:grid-cols-1 max-[760px]:gap-6.75 max-[760px]:min-h-0 max-[760px]:py-[46px_28px] max-[430px]:py-[36px_0]"
          aria-labelledby="home-page-title"
        >
          <div className="max-w-147.5 max-[760px]:max-w-none">
            <ul
              className="m-0 flex list-none flex-wrap gap-2 p-0"
              aria-label={t("pillarsAria")}
            >
              <li className="rounded-full bg-(--green-bg) px-3 py-1 text-[0.74rem] font-extrabold text-(--green-dark)">
                {t("pillarOffline")}
              </li>
              <li className="rounded-full bg-(--accent-bg) px-3 py-1 text-[0.74rem] font-extrabold text-(--accent)">
                {t("pillarSignals")}
              </li>
            </ul>
            <h1
              className="mt-4.5 mb-4 max-w-162.5 text-[clamp(2.55rem,5.5vw,4.65rem)] font-extrabold leading-[0.98] tracking-[-0.065em] text-(--gray-900) max-[760px]:text-[clamp(2.45rem,12vw,4rem)] max-[430px]:mt-3.75 max-[430px]:text-[clamp(2.35rem,13vw,3.5rem)]"
              id="home-page-title"
            >
              {t("titleTop")}
              <br />
              <span className="text-(--green-dark)">
                {t("titleBottom")}
              </span>
            </h1>
            <p className="text-[clamp(0.92rem,1.5vw,1.04rem)] leading-[1.6] text-(--gray-600) max-[760px]:max-w-none">
              {t("intro")}
            </p>
            <Button className="mt-7" onClick={onPlay}>
              {t("play")}
            </Button>
          </div>

          <HomeIllustration scene={scene} onDrawAnother={drawAnotherScene} />
        </section>

        <RadarShowcase scene={scene} />

        <HomeGuide />

        <section
          className="grid grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] gap-3 max-[760px]:grid-cols-1"
          aria-label={t("aboutAria")}
        >
          <article className="flex items-start gap-3.25 rounded-[17px] border border-(--gray-100) bg-(--surface)/75 p-4.5 shadow-[0_8px_22px_rgba(17,24,39,0.045)]">
            <span
              className="grid size-8.5 shrink-0 place-items-center rounded-[10px] bg-(--gray-50) text-[1.05rem]"
              aria-hidden="true"
            >
              🌱
            </span>
            <div>
              <h2 className="mt-px mb-1.25 text-[0.92rem] font-extrabold text-(--gray-900)">
                {t("breakTitle")}
              </h2>
              <p className="text-[0.76rem] leading-normal text-(--gray-600)">
                {t("breakText")}
              </p>
            </div>
          </article>

          <article className="flex items-start gap-3.25 rounded-[17px] border border-(--gray-100) bg-(--surface)/75 p-4.5 shadow-[0_8px_22px_rgba(17,24,39,0.045)]">
            <span
              className="grid size-8.5 shrink-0 place-items-center rounded-[10px] bg-(--gray-50) text-[1.05rem]"
              aria-hidden="true"
            >
              📲
            </span>
            <div>
              <h2 className="mt-px mb-1.25 text-[0.92rem] font-extrabold text-(--gray-900)">
                {t("mobileTitle")}
              </h2>
              <p className="text-[0.76rem] leading-normal text-(--gray-600)">
                {t("mobileText")}
              </p>
            </div>
          </article>
        </section>

        <p className="px-0 pt-4.5 pb-1 text-center text-[0.68rem] text-(--gray-600)">
          {t("footer")}
        </p>
        <p className="m-0 pb-1 text-center text-[0.68rem] text-(--gray-600)">
          <LegalNoticeLink />
        </p>
      </div>
    </main>
  );
}
