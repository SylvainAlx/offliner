import {
  NIGHT_CREDIT_CAP_MS,
  NIGHT_END_HOUR,
  OFFLINIUM_PER_HOUR,
  UNOBSERVED_OFFLINE_CREDIT_CAP_MS,
} from "../../utils/constants";
import { useTranslation } from "react-i18next";

const HOUR_MS = 60 * 60 * 1000;

const STEPS = [
  { id: "build", icon: "🏗️" },
  { id: "disconnect", icon: "📴" },
  { id: "stars", icon: "🚀" },
] as const;

const QUESTIONS = ["free", "account", "offline", "noConnection", "install", "data"] as const;

/** Values used by the texts of the steps and of the questions. */
const VALUES = {
  perHour: OFFLINIUM_PER_HOUR,
  cap: UNOBSERVED_OFFLINE_CREDIT_CAP_MS / HOUR_MS,
  nightEnd: NIGHT_END_HOUR,
  nightCap: NIGHT_CREDIT_CAP_MS / HOUR_MS,
};

const headingClass =
  "m-0 mb-4 text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-(--gray-900)";
const cardClass = "rounded-[17px] border border-(--gray-100) bg-(--surface)/75 p-4.5";

/** What the game is, for a new player as for a search engine. */
export default function HomeGuide() {
  const { t } = useTranslation("home");
  return (
    <>
      <section className="mb-10 max-[760px]:mb-7" aria-labelledby="home-how-title">
        <h2 id="home-how-title" className={headingClass}>
          {t("guide.howTitle")}
        </h2>
        <p className="m-0 mb-4 max-w-170 text-[0.9rem] leading-[1.6] text-(--gray-600)">
          {t("guide.howIntro")}
        </p>
        <ol className="m-0 grid list-none grid-cols-3 gap-3 p-0 max-[760px]:grid-cols-1">
          {STEPS.map((step, index) => (
            <li key={step.id} className={cardClass}>
              <span className="text-[1.4rem]" aria-hidden="true">
                {step.icon}
              </span>
              <h3 className="mt-2 mb-1.5 text-[0.92rem] font-extrabold text-(--gray-900)">
                {index + 1}. {t(`guide.steps.${step.id}.title`)}
              </h3>
              <p className="m-0 text-[0.78rem] leading-normal text-(--gray-600)">
                {t(`guide.steps.${step.id}.text`, VALUES)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-10 max-[760px]:mb-7" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title" className={headingClass}>
          {t("guide.faqTitle")}
        </h2>
        <div className="grid gap-2">
          {QUESTIONS.map((item) => (
            <details key={item} className={cardClass}>
              <summary className="cursor-pointer text-[0.88rem] font-extrabold text-(--gray-900)">
                {t(`guide.faq.${item}.question`)}
              </summary>
              <p className="mt-2 mb-0 text-[0.8rem] leading-normal text-(--gray-600)">
                {t(`guide.faq.${item}.answer`, VALUES)}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
