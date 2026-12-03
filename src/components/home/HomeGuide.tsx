import {
  NIGHT_CREDIT_CAP_MS,
  NIGHT_END_HOUR,
  OFFLINIUM_PER_HOUR,
  UNOBSERVED_OFFLINE_CREDIT_CAP_MS,
} from "../../utils/constants";

const HOUR_MS = 60 * 60 * 1000;

const STEPS = [
  {
    icon: "🏗️",
    title: "Bâtissez votre planète",
    text: "Mine de métal, ferme, réacteur, habitat : les constructions et la production avancent en temps réel, même application fermée.",
  },
  {
    icon: "📴",
    title: "Déconnectez-vous",
    text: `Votre temps hors ligne rapporte de l'Offlinium, ${OFFLINIUM_PER_HOUR} par heure au départ. Il paie vos bâtiments et accélère les chantiers.`,
  },
  {
    icon: "🚀",
    title: "Partez vers les étoiles",
    text: "Avec un spatioport, fondez des colonies et explorez l'inconnu. Avec un radar, échangez des signaux avec d'autres joueurs.",
  },
];

const QUESTIONS = [
  {
    question: "Offliner est-il gratuit ?",
    answer:
      "Oui, le jeu est gratuit et sans publicité. Un don à son auteur est possible, sans contrepartie dans le jeu.",
  },
  {
    question: "Faut-il créer un compte ?",
    answer: "Non. Vous appuyez sur « Jouer » et votre partie commence, sans inscription ni serveur de jeu.",
  },
  {
    question: "Comment le temps hors ligne est-il compté ?",
    answer: `Offliner suit l'état de la connexion de votre appareil : mode avion, Wi-Fi et données mobiles coupés. Après une absence qu'il n'a pas pu observer, il vous demande si vous êtes resté hors ligne et compte au plus ${UNOBSERVED_OFFLINE_CREDIT_CAP_MS / HOUR_MS} h. La nuit, entre minuit et ${NIGHT_END_HOUR} h, ${NIGHT_CREDIT_CAP_MS / HOUR_MS} h au maximum sont comptées.`,
  },
  {
    question: "Peut-on jouer sans connexion ?",
    answer:
      "Oui. Après une première visite en ligne, Offliner fonctionne hors connexion.",
  },
  {
    question: "Comment l'installer sur mon téléphone ?",
    answer:
      "Offliner s'ajoute à l'écran d'accueil depuis votre navigateur, sans passer par un store. Le jeu vous guide après le bouton « Jouer ».",
  },
  {
    question: "Où sont enregistrées mes données ?",
    answer:
      "Sur votre appareil uniquement. Vous pouvez exporter votre partie dans un fichier pour la sauvegarder ou la transférer. Seules des statistiques de visite anonymes, sans cookie, sont comptées, et vous pouvez les désactiver dans l'onglet Compte.",
  },
];

const headingClass =
  "m-0 mb-4 text-[clamp(1.4rem,3vw,2rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-(--gray-900)";
const cardClass = "rounded-[17px] border border-(--gray-100) bg-(--surface)/75 p-4.5";

/** What the game is, for a new player as for a search engine. */
export default function HomeGuide() {
  return (
    <>
      <section className="mb-10 max-[760px]:mb-7" aria-labelledby="home-how-title">
        <h2 id="home-how-title" className={headingClass}>
          Comment jouer à Offliner
        </h2>
        <p className="m-0 mb-4 max-w-170 text-[0.9rem] leading-[1.6] text-(--gray-600)">
          Offliner est un jeu de gestion de planète dans le navigateur, dans l&apos;esprit
          d&apos;OGame, joué en solo. Sa différence : au lieu de vous retenir devant
          l&apos;écran, il récompense les moments où vous le posez. Une façon ludique de
          réduire votre temps d&apos;écran.
        </p>
        <ol className="m-0 grid list-none grid-cols-3 gap-3 p-0 max-[760px]:grid-cols-1">
          {STEPS.map((step, index) => (
            <li key={step.title} className={cardClass}>
              <span className="text-[1.4rem]" aria-hidden="true">
                {step.icon}
              </span>
              <h3 className="mt-2 mb-1.5 text-[0.92rem] font-extrabold text-(--gray-900)">
                {index + 1}. {step.title}
              </h3>
              <p className="m-0 text-[0.78rem] leading-normal text-(--gray-600)">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-10 max-[760px]:mb-7" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title" className={headingClass}>
          Questions fréquentes
        </h2>
        <div className="grid gap-2">
          {QUESTIONS.map((item) => (
            <details key={item.question} className={cardClass}>
              <summary className="cursor-pointer text-[0.88rem] font-extrabold text-(--gray-900)">
                {item.question}
              </summary>
              <p className="mt-2 mb-0 text-[0.8rem] leading-normal text-(--gray-600)">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
