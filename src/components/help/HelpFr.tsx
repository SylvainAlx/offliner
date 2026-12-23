import {
  EXPLORATION_CHANCES,
  RADAR_EMPTY_FACTOR,
  getExplorationChances,
} from "../../models/exploration";
import { formatChance, formatPercent } from "../../utils/format";
import { FLAG_HEIGHT, FLAG_WIDTH } from "../../utils/flag";
import { getSlotCost } from "../../models/slots";
import {
  BASE_STORAGE_CAPACITY,
  FOOD_STORAGE_RATIO,
  getRadarMessageLength,
  LABORATORY_BONUS_PER_LEVEL,
  SOLAR_ENERGY_PER_LEVEL,
  STORAGE_CAPACITY_FACTOR,
} from "../../models/buildings";
import {
  ABSENCE_REPORT_MIN_MS,
  CARGO_CAPACITY_PER_LEVEL,
  DYSON_ENERGY_PER_STAGE,
  DYSON_SPACEPORT_LEVEL,
  DYSON_STAGES,
  CARGO_FUEL_PER_AU,
  COLONISTS_PER_SHIP,
  COLONIZATION_COST,
  COLONIZATION_FUEL_PER_AU,
  FEAST_DURATION_MS,
  FEAST_MEAL_HOURS,
  FEAST_METAL_BONUS,
  FLIGHT_MS_PER_AU,
  NIGHT_CREDIT_CAP_MS,
  NIGHT_END_HOUR,
  CARGO_FUEL_PER_LY,
  COLONIZATION_FUEL_PER_LY,
  EXPLORATION_DURATION_MS,
  EXPLORATION_FUEL,
  BASE_RESCUE_SLOTS,
  BASE_WEEKLY_SLOTS,
  SLOT_COST_FACTOR,
  FLIGHT_MS_PER_LY,
  INTERSTELLAR_BASE_LEVEL,
  MIN_FLIGHT_MS,
  SPACEPORT_RANGE_AU_PER_LEVEL,
  BASE_FOOD_PER_HOUR,
  BASE_METAL_PER_HOUR,
  FOOD_PER_INHABITANT_PER_HOUR,
  OFFLINIUM_DELIVERY_INTERVAL,
  PLANET_FIELDS,
  SPEED_UP_MS_PER_OFFLINIUM,
  STARTING_POPULATION,
  STARTING_RESOURCES,
  UNOBSERVED_GAP_THRESHOLD_MS,
  UNOBSERVED_OFFLINE_CREDIT_CAP_MS,
} from "../../utils/constants";
import {
  ACHIEVEMENT_REWARDS,
  type AchievementTier,
} from "../../models/achievement";
import { DYSON_TOTAL_COST, getDysonStageCost } from "../../models/dyson";
import { INHABITANTS_PER_WALKER, MAX_WALKERS } from "../../utils/surfaceWalkers";
import Card from "../ui/Card";
import { achievementTierLabel } from "../../i18n/labels";
import { BuildingList, HelpGroup, HelpSection } from "./shared";
import { bullet, format, list, text } from "./styles";

/** The three ideas to know before anything else. */
const ESSENTIALS = [
  {
    icon: "⬡",
    title: "Hors ligne",
    text: `1 Offlinium toutes les ${OFFLINIUM_DELIVERY_INTERVAL / 1000} s passées sans connexion.`,
  },
  {
    icon: "⏱️",
    title: "En temps réel",
    text: "La planète produit, construit et grandit, même application fermée.",
  },
  {
    icon: "🏗️",
    title: "Construire",
    text: "Métal et Offlinium paient les bâtiments, l'Offlinium accélère les chantiers.",
  },
];

/** The in-game help, in French. */
export default function HelpFr() {
  return (
    <Card ariaLabel="Aide et informations" title="Aide" subtitle="Comment fonctionne Offliner ?">
      <section className="w-full" aria-label="L'essentiel">
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 max-sm:grid-cols-1">
          {ESSENTIALS.map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-1 rounded-2xl border border-(--accent-border) bg-(--accent-bg) p-3 max-sm:flex-row max-sm:items-center max-sm:gap-3"
            >
              <span className="text-[1.3rem] leading-none" aria-hidden="true">
                {item.icon}
              </span>
              <span>
                <strong className="block text-[0.85rem] text-(--gray-900)">{item.title}</strong>
                <span className="block text-[0.76rem] leading-snug text-(--gray-600)">
                  {item.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <HelpGroup title="Les bases">
        <HelpSection icon="🚀" title="Bien démarrer" defaultOpen>
          <p className={text}>
            Vous arrivez sur une planète vierge de {PLANET_FIELDS} cases avec{" "}
            {format(STARTING_RESOURCES.metal)} de métal,{" "}
            {format(STARTING_RESOURCES.food)} d&apos;alimentation,{" "}
            {format(STARTING_RESOURCES.offlinium)} d&apos;Offlinium et{" "}
            {STARTING_POPULATION} habitants. Un ordre qui fonctionne bien :
          </p>
          <ol className="m-0 grid list-decimal gap-1.5 pl-5 marker:font-bold marker:text-(--accent) text-[0.86rem] leading-normal text-(--gray-600)">
            <li>la mine de métal, pour ne plus manquer de matériaux ;</li>
            <li>le réacteur, dès que l&apos;énergie passe dans le rouge ;</li>
            <li>la ferme, avant que la population ne dépasse la production ;</li>
            <li>l&apos;habitat, pour loger plus de monde et faire tourner les bâtiments ;</li>
            <li>le dépôt, quand le métal ou l&apos;alimentation plafonnent.</li>
          </ol>
          <p className={text}>
            Seuls la mine, la ferme et le réacteur sont ouverts au départ. Les autres
            bâtiments se débloquent ensuite : voir « Les bâtiments ».
          </p>
          <p className={text}>
            Le bilan de la page Planète signale en clair ce qui bloque :
            énergie, personnel, famine ou dépôt plein.
          </p>
        </HelpSection>

        <HelpSection icon="🧭" title="Se déplacer">
          <ul className={list}>
            <li className={bullet}>
              Chaque onglet a sa propre adresse, par exemple{" "}
              <strong>/#/empire</strong> ou <strong>/#/aide</strong> : vous pouvez
              l&apos;ajouter à vos favoris, et la page se rouvre sur le même
              onglet.
            </li>
            <li className={bullet}>
              La touche « précédent » de votre téléphone ou de votre navigateur
              ramène à l&apos;onglet que vous veniez de quitter, au lieu de
              fermer l&apos;application.
            </li>
            <li className={bullet}>
              Cela fonctionne aussi sans connexion.
            </li>
            <li className={bullet}>
              La langue du jeu (français ou anglais) se choisit dans l&apos;onglet
              Compte ; tant que vous n&apos;avez pas choisi, c&apos;est celle de
              votre appareil (l&apos;anglais s&apos;il parle une autre langue).
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⏱️" title="Deux horloges">
          <ul className={list}>
            <li className={bullet}>
              <strong>Le temps réel</strong> fait tourner la planète en
              permanence, application ouverte ou fermée : constructions,
              production de métal et d&apos;alimentation, croissance de la
              population.
            </li>
            <li className={bullet}>
              <strong>Le temps hors ligne</strong> ne sert qu&apos;à une chose :
              produire l&apos;Offlinium.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⬡" title="L'Offlinium">
          <ul className={list}>
            <li className={bullet}>
              1 particule toutes les {OFFLINIUM_DELIVERY_INTERVAL / 1000} secondes
              passées hors ligne, soit {format(3600_000 / OFFLINIUM_DELIVERY_INTERVAL)}{" "}
              par heure.
            </li>
            <li className={bullet}>
              Le laboratoire augmente ce gain de{" "}
              {Math.round(LABORATORY_BONUS_PER_LEVEL * 100)} % par niveau.
            </li>
            <li className={bullet}>
              Il n&apos;est jamais plafonné par le dépôt.
            </li>
            <li className={bullet}>
              Au comptoir d&apos;échange de la page Planète, l&apos;Offlinium
              s&apos;échange contre du métal ou de l&apos;alimentation : 1 h
              d&apos;Offlinium vaut 1 h de production de la planète affichée,
              dans la limite de la place au dépôt. Le bonus d&apos;un festin
              n&apos;y compte pas.
            </li>
            <li className={bullet}>
              La nuit, entre minuit et {NIGHT_END_HOUR} h, seules{" "}
              {NIGHT_CREDIT_CAP_MS / 3600000} h hors ligne sont comptées au
              maximum : laisser son téléphone hors ligne toute la nuit ne
              rapporte pas plus.
            </li>
          </ul>
          <p className={text}>
            Pour tester, activez le mode avion, coupez le Wi-Fi ou utilisez
            l&apos;onglet Réseau (Network → Offline) de vos outils de
            développement.
          </p>
          <p className="m-0 rounded-xl bg-(--gray-50) p-3 text-[0.8rem] leading-normal text-(--gray-600)">
            <strong>Application fermée ?</strong> Elle ne peut alors pas
            vérifier votre connexion. Après plus de{" "}
            {UNOBSERVED_GAP_THRESHOLD_MS / 60000} minutes sans pouvoir le faire,
            elle vous demande à votre retour si vous êtes resté hors ligne : ce
            temps n&apos;est compté que si vous répondez oui, dans la limite de{" "}
            {UNOBSERVED_OFFLINE_CREDIT_CAP_MS / 3600000} h par absence.
          </p>
          <p className="m-0 rounded-xl bg-(--gray-50) p-3 text-[0.8rem] leading-normal text-(--gray-600)">
            <strong>Pendant votre absence.</strong> Après plus de{" "}
            {ABSENCE_REPORT_MIN_MS / 60000} minutes loin du jeu, une fenêtre
            vous résume à votre retour ce qui s&apos;est passé : la production
            de vos planètes, les chantiers terminés, les vols arrivés, les
            nouveaux habitants et les succès débloqués. Si l&apos;application a
            dû vous demander si vous êtes resté hors ligne, le résumé vient
            après votre réponse. Il n&apos;est pas conservé une fois fermé.
          </p>
        </HelpSection>

        <HelpSection icon="🏗️" title="Constructions">
          <ul className={list}>
            <li className={bullet}>Une seule construction à la fois.</li>
            <li className={bullet}>
              Chaque niveau occupe une case de la planète et coûte du métal et
              de l&apos;Offlinium. Plus il coûte cher, plus il est long.
            </li>
            <li className={bullet}>
              Accélérer coûte 1 ⬡ par {SPEED_UP_MS_PER_OFFLINIUM / 1000} secondes
              gagnées : une heure hors ligne paie une heure de construction.
            </li>
            <li className={bullet}>Annuler rembourse tout le coût.</li>
            <li className={bullet}>
              Depuis la fiche d&apos;un bâtiment, « Démolir un niveau » le fait
              redescendre d&apos;un niveau, tout de suite : le coût de ce niveau
              est rendu et sa case libérée.
            </li>
          </ul>
          <p className={text}>
            En vue Surface, touchez un bâtiment pour le construire ou
            l&apos;améliorer ; la flèche verte signale ceux que vous pouvez
            améliorer tout de suite. La planète est dessinée à côté de son
            nom, dans les deux vues (Surface et Liste), avec en dessous le chef
            planétaire : touchez sa pastille pour ouvrir les habitants célèbres.
            Le crayon à côté du nom permet de renommer la planète affichée.
          </p>
          <p className={text}>
            Dans chaque fenêtre de renommage (planète, étoile, habitant
            célèbre), le dé 🎲 propose un nom au hasard. Relancez autant que
            vous voulez : rien n&apos;est enregistré avant de valider.
          </p>
        </HelpSection>

        <HelpSection icon="🎖️" title="Succès et récompenses">
          <ul className={list}>
            <li className={bullet}>
              Chaque succès donne une fois de l&apos;Offlinium, selon son
              palier :{" "}
              {Object.entries(ACHIEVEMENT_REWARDS)
                .map(
                  ([tier, reward]) =>
                    `${achievementTierLabel(tier as AchievementTier)} ${format(reward)} ⬡`,
                )
                .join(", ")}
              .
            </li>
            <li className={bullet}>
              Réclamez la récompense dans l&apos;onglet Succès. Le laboratoire
              ne l&apos;augmente pas.
            </li>
            <li className={bullet}>
              Un succès débloqué le reste, même si vous démolissez un bâtiment
              ou perdez des habitants.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏆" title="Score">
          <ul className={list}>
            <li className={bullet}>
              1 point pour 1000 ressources investies dans votre empire :
              chaque niveau de bâtiment construit, sur toutes vos planètes,
              chaque colonie fondée et le métal versé à la sphère de Dyson.
            </li>
            <li className={bullet}>
              L&apos;Offlinium, plus rare, compte double : 1000 ⬡ valent 2
              points.
            </li>
            <li className={bullet}>
              Le score suit ce que vous possédez : un niveau démoli, donc
              remboursé, retire ses points.
            </li>
            <li className={bullet}>
              Vos signaux radar portent votre score du moment, pour comparer
              votre progression avec d&apos;autres joueurs.
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>

      <HelpGroup title="Votre planète">
        <HelpSection icon="🏭" title="Les bâtiments">
          <p className={text}>
            Les prérequis se remplissent planète par planète. Un bâtiment déjà construit
            reste toujours améliorable.
          </p>
          <BuildingList requiresLabel="Nécessite :" />
          <p className={text}>
            Le palais n&apos;a qu&apos;un niveau et vous n&apos;en construisez
            qu&apos;un seul, sur la planète de votre choix. C&apos;est le seul
            bâtiment qui coûte aussi de l&apos;alimentation.
          </p>
        </HelpSection>

        <HelpSection icon="🏞️" title="La vie en surface">
          <ul className={list}>
            <li className={bullet}>
              Vos habitants marchent devant les bâtiments : un pour{" "}
              {INHABITANTS_PER_WALKER} habitants, au moins un et {MAX_WALKERS} au
              plus. Touchez le chef ou un habitant célèbre pour savoir qui
              c&apos;est.
            </li>
            <li className={bullet}>
              Les bâtiments s&apos;animent. Ils ralentissent quand l&apos;énergie ou
              le personnel manquent, et s&apos;arrêtent quand il n&apos;y en a plus
              du tout. Le réacteur, qui produit l&apos;énergie, ne dépend que du
              personnel.
            </li>
            <li className={bullet}>
              La fusée quitte le spatioport tant qu&apos;un vaisseau parti de cette
              planète est en vol : colonisation, cargo ou exploration.
            </li>
            <li className={bullet}>
              Ces animations sont coupées si votre appareil demande moins de
              mouvement.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⚡" title="Énergie et personnel">
          <ul className={list}>
            <li className={bullet}>
              Les bâtiments consomment de l&apos;énergie. Le réacteur la
              produit, et chaque niveau construit ajoute{" "}
              {SOLAR_ENERGY_PER_LEVEL} d&apos;énergie solaire.
            </li>
            <li className={bullet}>
              Les physicien·nes et la sphère de Dyson augmentent l&apos;énergie
              produite.
            </li>
            <li className={bullet}>
              Ils ont aussi besoin d&apos;habitants pour tourner (sauf
              l&apos;habitat).
            </li>
            <li className={bullet}>
              S&apos;il manque de l&apos;énergie ou du personnel, toute la
              production ralentit dans la même proportion.
            </li>
            <li className={bullet}>
              Sans aucun bâtiment, la planète produit tout de même{" "}
              {BASE_METAL_PER_HOUR} de métal et {BASE_FOOD_PER_HOUR}{" "}
              d&apos;alimentation par heure.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="📦" title="Stockage">
          <p className={text}>
            Le métal et l&apos;alimentation sont stockés dans le dépôt : sans
            lui, le métal plafonne à {format(BASE_STORAGE_CAPACITY)} et
            l&apos;alimentation à{" "}
            {format(BASE_STORAGE_CAPACITY * FOOD_STORAGE_RATIO)}, et chaque
            niveau multiplie ces capacités par{" "}
            {format(STORAGE_CAPACITY_FACTOR)}. Au-delà, ce qui est
            produit est perdu. L&apos;Offlinium n&apos;est jamais plafonné.
          </p>
        </HelpSection>

        <HelpSection icon="👥" title="Population">
          <ul className={list}>
            <li className={bullet}>
              L&apos;habitat fixe le nombre maximum d&apos;habitants : chaque
              niveau en loge davantage.
            </li>
            <li className={bullet}>
              Tant qu&apos;il reste de la place et de quoi manger, la population
              grandit en temps réel.
            </li>
            <li className={bullet}>
              Chaque habitant mange {FOOD_PER_INHABITANT_PER_HOUR} unité
              d&apos;alimentation par heure : sans ferme suffisante, la
              population finit par diminuer.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏮" title="Festin">
          <p className={text}>
            Trop d&apos;alimentation en réserve ? Donnez un festin depuis la page
            Planète.
          </p>
          <ul className={list}>
            <li className={bullet}>
              Il coûte {FEAST_MEAL_HOURS} h de repas de toute la population, payées
              d&apos;un coup avec l&apos;alimentation de la planète.
            </li>
            <li className={bullet}>
              La planète produit {formatPercent(FEAST_METAL_BONUS)} de métal en plus
              pendant {FEAST_DURATION_MS / 3600000} h, même application fermée.
            </li>
            <li className={bullet}>
              Un seul festin à la fois par planète. Des lampions flottent alors
              au-dessus de la surface.
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>

      <HelpGroup title="Au-delà">
        <HelpSection icon="👑" title="Habitants célèbres">
          <p className={text}>
            Un chef planétaire guide votre colonie dès le premier jour. Ensuite,
            chaque semaine passée sur la planète, un nouvel habitant se
            distingue. Retrouvez-les dans l&apos;onglet Habitants pour leur
            donner un nom, un titre et une histoire. Une pastille verte signale
            ceux qui attendent encore la leur.
          </p>
          <ul className={list}>
            <li className={bullet}>
              Chaque habitant de la semaine, comme chaque rescapé, a une
              spécialité qui donne +5 % à sa planète : géologue (métal), agronome (aliments), physicien·ne
              (énergie), ingénieur·e (vitesse des chantiers), logisticien·ne
              (dépôt et cargos), médecin (croissance), pilote (vitesse des
              vols). Les chercheur·ses ajoutent +5 % d&apos;Offlinium à tout
              l&apos;empire.
            </li>
            <li className={bullet}>
              Les bonus d&apos;une même spécialité s&apos;additionnent : trois
              géologues sur une planète, c&apos;est +15 % de métal.
            </li>
            <li className={bullet}>
              Ils arrivent sur la planète mère. Depuis leur fiche, envoyez-les
              vivre sur une colonie : leur bonus les suit. Le panneau Population
              liste les spécialistes de chaque planète.
            </li>
            <li className={bullet}>
              {BASE_WEEKLY_SLOTS} emplacements d&apos;habitants de la semaine au
              départ. Quand ils sont tous occupés, les semaines suivantes
              attendent : débloquez un emplacement avec l&apos;alimentation de la
              planète affichée ({format(getSlotCost(0))} pour le{" "}
              {BASE_WEEKLY_SLOTS + 1}ᵉ, puis{" "}
              {format(SLOT_COST_FACTOR)} fois plus à chaque fois),
              et l&apos;habitant qui attendait arrive aussitôt. Sans limite de
              nombre.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏛️" title="Nation">
          <p className={text}>
            Le palais ouvre l&apos;onglet Nation. Sa planète devient la capitale, et
            son chef planétaire le chef d&apos;État.
          </p>
          <ul className={list}>
            <li className={bullet}>
              Choisissez un nom, une devise et un régime. Ils ne donnent aucun
              bonus : suivez votre imagination.
            </li>
            <li className={bullet}>
              Dessinez le drapeau sur une grille de {FLAG_WIDTH} × {FLAG_HEIGHT}{" "}
              pixels, à partir d&apos;un modèle, au hasard ou de zéro. Il flotte
              ensuite sur le palais.
            </li>
            <li className={bullet}>
              La carte de visite réunit le drapeau et les chiffres de votre empire
              dans une image à partager ou à télécharger. Elle est créée sur votre
              appareil : rien n&apos;est envoyé sans vous.
            </li>
            <li className={bullet}>
              Si vous démolissez le palais, la nation est masquée. Reconstruisez-le,
              ici ou ailleurs, pour la retrouver telle quelle.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="☀️" title="Système planétaire">
          <p className={text}>
            Le spatioport ouvre l&apos;onglet Système, rangé en trois volets :
          </p>
          <ul className={list}>
            <li className={bullet}>
              <strong>Carte</strong> : les systèmes et leurs planètes, avec leur
              distance, leur température et leurs cases. C&apos;est depuis la fiche
              d&apos;une planète libre que partent les colons. Le crayon à côté
              du nom d&apos;un système permet de renommer son étoile, dès que
              le système est ouvert : les planètes libres prennent le nouveau
              nom, les vôtres gardent le leur.
            </li>
            <li className={bullet}>
              <strong>Vols</strong> : les vaisseaux en route (leur nombre
              s&apos;affiche sur le volet), les derniers rapports, l&apos;envoi d&apos;un
              cargo et l&apos;exploration de l&apos;inconnu.
            </li>
            <li className={bullet}>
              <strong>Dyson</strong> : le chantier de la sphère.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🚀" title="Expéditions et colonies">
          <ul className={list}>
            <li className={bullet}>
              Chaque niveau de spatioport porte{" "}
              {format(SPACEPORT_RANGE_AU_PER_LEVEL)} UA plus loin,
              depuis sa planète. Les planètes hors de portée sont estompées sur la
              carte.
            </li>
            <li className={bullet}>
              Aucun vaisseau (colonisation, cargo ou exploration) ne part d&apos;une
              planète dont le spatioport est en chantier : attendez la fin des
              travaux ou partez d&apos;une autre planète.
            </li>
            <li className={bullet}>
              <strong>Systèmes voisins</strong> : la carte stellaire montre 4
              systèmes autour du vôtre. Au-delà du niveau{" "}
              {INTERSTELLAR_BASE_LEVEL}, chaque niveau de spatioport ouvre un
              système de plus. Ces vols durent {FLIGHT_MS_PER_LY / 3600000} h par
              année-lumière et coûtent {COLONIZATION_FUEL_PER_LY} ⬡ (colonisation)
              ou {CARGO_FUEL_PER_LY} ⬡ (cargo) par année-lumière.
            </li>
            <li className={bullet}>
              <strong>Colonisation</strong> : {format(COLONIZATION_COST.metal)} de
              métal, {format(COLONIZATION_COST.food)} d&apos;alimentation,{" "}
              {COLONISTS_PER_SHIP} colons et {COLONIZATION_FUEL_PER_AU} ⬡ de
              carburant par UA. La colonie démarre avec ses colons, un petit stock
              et son propre gouverneur. Le nombre de colonies n&apos;est pas
              limité.
            </li>
            <li className={bullet}>
              <strong>Cargo</strong> : transporte du métal et de
              l&apos;alimentation vers une de vos planètes, jusqu&apos;à{" "}
              {format(CARGO_CAPACITY_PER_LEVEL)} unités par niveau de spatioport,
              pour {CARGO_FUEL_PER_AU} ⬡ par UA. Il se prépare dans le volet Vols,
              ou avec « Envoyer un cargo ici » sur la fiche de la destination.
            </li>
            <li className={bullet}>
              Le vol dure {FLIGHT_MS_PER_AU / 3600000} h par UA (
              {MIN_FLIGHT_MS / 60000} min au minimum), en temps réel.
            </li>
            <li className={bullet}>
              Chaque planète a ses propres réserves, sa population et son
              chantier ; l&apos;Offlinium est commun. Passez de l&apos;une à
              l&apos;autre avec le sélecteur au-dessus des ressources.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🔆" title="Sphère de Dyson">
          <ul className={list}>
            <li className={bullet}>
              Un chantier pour tout l&apos;empire, autour de l&apos;étoile de votre
              planète d&apos;origine. Il se trouve dans l&apos;onglet Système, volet
              Dyson, et s&apos;ouvre quand un spatioport atteint le niveau{" "}
              {DYSON_SPACEPORT_LEVEL}.
            </li>
            <li className={bullet}>
              Il ne demande que du métal : de quoi employer celui qu&apos;un dépôt
              plein laisse perdre. Vous versez celui de la planète affichée en haut
              de l&apos;écran, quelle qu&apos;elle soit, et le versement est définitif.
            </li>
            <li className={bullet}>
              {DYSON_STAGES} paliers : le premier coûte{" "}
              {format(getDysonStageCost(1))} métal, chaque suivant de plus en
              plus, {format(DYSON_TOTAL_COST)} en tout.
            </li>
            <li className={bullet}>
              Chaque palier ajoute {Math.round(DYSON_ENERGY_PER_STAGE * 100)} %
              à l&apos;énergie produite par les planètes de ce système. Celles des
              systèmes voisins ont une autre étoile : elles n&apos;en reçoivent
              pas.
            </li>
            <li className={bullet}>
              La sphère se construit à vue autour de l&apos;étoile, dans le ciel de
              la vue Surface et sur la carte du système. Trois succès marquent son
              avancée. La sphère achevée, votre civilisation capte toute
              l&apos;énergie de son étoile : c&apos;est le type II de l&apos;échelle
              de Kardachev.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🗺️" title="Empire">
          <p className={text}>
            L&apos;onglet Empire réunit toutes vos planètes sur un seul écran,
            sans avoir à passer de l&apos;une à l&apos;autre.
          </p>
          <ul className={list}>
            <li className={bullet}>
              <strong>Total de l&apos;empire</strong> : métal, alimentation,
              énergie et population de toutes vos planètes additionnés, avec la
              production à l&apos;heure. L&apos;Offlinium, commun à tout
              l&apos;empire, est compté une seule fois. Le palier de la sphère de
              Dyson s&apos;y affiche dès le premier versement.
            </li>
            <li className={bullet}>
              <strong>Chaque planète</strong> : ses stocks sur la capacité de son
              dépôt, sa production à l&apos;heure, son énergie et sa population.
              L&apos;alimentation est comptée nette : production moins ce que
              mangent les habitants.
            </li>
            <li className={bullet}>
              Un encadré orange signale un problème : dépôt plein (la production
              en plus est perdue), énergie en déficit ou alimentation qui
              baisse.
            </li>
            <li className={bullet}>
              « Ouvrir la planète » affiche cette planète dans l&apos;onglet
              Planète.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🌌" title="Explorer l'inconnu">
          <ul className={list}>
            <li className={bullet}>
              Depuis le volet Vols de l&apos;onglet Système, envoyez un vaisseau
              au-delà des cartes :{" "}
              {EXPLORATION_FUEL} ⬡ de carburant, retour en{" "}
              {EXPLORATION_DURATION_MS / 3600000} h en temps réel (moins avec des
              pilotes). Une seule exploration à la fois.
            </li>
            <li className={bullet}>
              Au retour, sans radar : du vide ({EXPLORATION_CHANCES.nothing} %), du
              métal ({EXPLORATION_CHANCES.metal} %), de l&apos;Offlinium (
              {EXPLORATION_CHANCES.offlinium} %), une épave avec un peu des deux (
              {EXPLORATION_CHANCES.wreck} %) ou un rescapé (
              {EXPLORATION_CHANCES.survivor} %).
            </li>
            <li className={bullet}>
              Le radar de la planète de départ guide le vaisseau : chaque niveau
              réduit de {Math.round((1 - RADAR_EMPTY_FACTOR) * 100)} % les chances
              de revenir à vide, au profit des autres découvertes. Au niveau 5,
              elles tombent à {formatChance(getExplorationChances(5).nothing)}.
            </li>
            <li className={bullet}>
              Le métal trouvé grandit avec le spatioport de départ et peut dépasser
              la capacité du dépôt.
            </li>
            <li className={bullet}>
              {BASE_RESCUE_SLOTS} emplacements de rescapés au départ ; quand ils sont
              tous occupés, une épave remplace le rescapé trouvé. Les rescapés ne
              comptent pas parmi les habitants de la semaine.
            </li>
            <li className={bullet}>
              Chaque emplacement de plus se débloque avec l&apos;alimentation de la
              planète de départ : {format(getSlotCost(0))} pour le{" "}
              {BASE_RESCUE_SLOTS + 1}ᵉ, puis{" "}
              {format(SLOT_COST_FACTOR)} fois plus à chaque
              fois ({format(getSlotCost(1))}, {format(getSlotCost(2))}…).
              Il faut donc agrandir le dépôt pour stocker assez d&apos;alimentation.
              Sans limite de nombre.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="📡" title="Radar et signaux">
          <ul className={list}>
            <li className={bullet}>
              Le radar ouvre l&apos;onglet Communications. Émettez un signal : choisissez
              la planète et écrivez votre message ({getRadarMessageLength(1)} caractères
              par niveau de radar). Seul son chef planétaire le signe : c&apos;est son
              rôle, lui qui n&apos;a pas de spécialité.
            </li>
            <li className={bullet}>
              Le radar sert aussi au-delà des messages : il guide les explorations
              qui partent de sa planète, qui reviennent moins souvent à vide à
              chaque niveau (voir « Explorer l&apos;inconnu »).
            </li>
            <li className={bullet}>
              Le signal devient un code et un QR code. Transmettez-les comme vous
              voulez : message, e-mail, réseau social, écran montré à un ami…
            </li>
            <li className={bullet}>
              Pour capter le signal d&apos;un autre joueur, collez son code ou
              photographiez son QR code dans l&apos;onglet Recevoir. Il rejoint
              votre journal, avec le portrait de son auteur.
            </li>
            <li className={bullet}>
              Aucun serveur n&apos;intervient. Le code est encodé, pas chiffré :
              ne mettez rien de personnel dans un message.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="💾" title="Vos données">
          <ul className={list}>
            <li className={bullet}>Pas de compte ni de serveur : tout reste sur votre appareil.</li>
            <li className={bullet}>La partie est sauvegardée automatiquement.</li>
            <li className={bullet}>
              Depuis l&apos;onglet Compte, exportez une sauvegarde pour la garder
              ou la transférer sur un autre appareil.
            </li>
            <li className={bullet}>
              Effacer les données du navigateur efface aussi la partie, et un
              navigateur à court de place peut en supprimer. Offliner demande
              au navigateur de protéger vos données ; l&apos;onglet Compte
              indique s&apos;il l&apos;a accepté.
            </li>
            <li className={bullet}>
              Un rappel apparaît après 7 jours sans sauvegarde.
            </li>
            <li className={bullet}>
              Offliner compte anonymement les onglets ouverts et les liens
              externes cliqués, sans cookie ni identifiant et sans rien de
              votre partie. Vous pouvez le
              désactiver dans l&apos;onglet Compte, rubrique « Mesure
              d&apos;audience ».
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>
    </Card>
  );
}
