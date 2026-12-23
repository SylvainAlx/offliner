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
    title: "Offline",
    text: `1 Offlinium for every ${OFFLINIUM_DELIVERY_INTERVAL / 1000} s spent without a connection.`,
  },
  {
    icon: "⏱️",
    title: "In real time",
    text: "The planet produces, builds and grows, even with the app closed.",
  },
  {
    icon: "🏗️",
    title: "Build",
    text: "Metal and Offlinium pay for buildings, Offlinium speeds up construction.",
  },
];

/** The in-game help, in English. */
export default function HelpEn() {
  return (
    <Card ariaLabel="Help and information" title="Help" subtitle="How does Offliner work?">
      <section className="w-full" aria-label="The essentials">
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

      <HelpGroup title="The basics">
        <HelpSection icon="🚀" title="Getting started" defaultOpen>
          <p className={text}>
            You land on a blank planet of {PLANET_FIELDS} fields with{" "}
            {format(STARTING_RESOURCES.metal)} metal, {format(STARTING_RESOURCES.food)} food,{" "}
            {format(STARTING_RESOURCES.offlinium)} Offlinium and {STARTING_POPULATION}{" "}
            inhabitants. An order that works well:
          </p>
          <ol className="m-0 grid list-decimal gap-1.5 pl-5 marker:font-bold marker:text-(--accent) text-[0.86rem] leading-normal text-(--gray-600)">
            <li>the metal mine, so you never run short of materials;</li>
            <li>the reactor, as soon as energy goes into the red;</li>
            <li>the farm, before the population outgrows production;</li>
            <li>the habitat, to house more people and keep the buildings running;</li>
            <li>the depot, when metal or food hits its limit.</li>
          </ol>
          <p className={text}>
            Only the mine, the farm and the reactor are open at first. The other
            buildings unlock later: see “Buildings”.
          </p>
          <p className={text}>
            The overview on the Planet page plainly shows what is holding you back:
            energy, staff, famine or a full depot.
          </p>
        </HelpSection>

        <HelpSection icon="🧭" title="Getting around">
          <ul className={list}>
            <li className={bullet}>
              Each tab has its own address, for example <strong>/#/empire</strong> or{" "}
              <strong>/#/aide</strong>: you can bookmark it, and the page reopens on the
              same tab.
            </li>
            <li className={bullet}>
              The “back” button of your phone or browser returns to the tab you just
              left, instead of closing the app.
            </li>
            <li className={bullet}>This also works without a connection.</li>
            <li className={bullet}>
              The game&apos;s language (French or English) is chosen in the Account tab;
              until you choose one, it follows your device (English if it speaks
              another language).
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⏱️" title="Two clocks">
          <ul className={list}>
            <li className={bullet}>
              <strong>Real time</strong> keeps the planet running all the time, app open
              or closed: construction, metal and food production, population growth.
            </li>
            <li className={bullet}>
              <strong>Offline time</strong> is used for one thing only: producing
              Offlinium.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⬡" title="Offlinium">
          <ul className={list}>
            <li className={bullet}>
              1 particle for every {OFFLINIUM_DELIVERY_INTERVAL / 1000} seconds spent
              offline, that is {format(3600_000 / OFFLINIUM_DELIVERY_INTERVAL)} per hour.
            </li>
            <li className={bullet}>
              The laboratory raises this gain by{" "}
              {Math.round(LABORATORY_BONUS_PER_LEVEL * 100)}% per level.
            </li>
            <li className={bullet}>It is never capped by the depot.</li>
            <li className={bullet}>
              At the exchange counter on the Planet page, Offlinium can be traded for
              metal or food: 1 h of Offlinium is worth 1 h of the shown planet&apos;s
              production, within the room left in the depot. The bonus of a feast does
              not count.
            </li>
            <li className={bullet}>
              At night, between midnight and {NIGHT_END_HOUR} a.m., at most{" "}
              {NIGHT_CREDIT_CAP_MS / 3600000} h offline are counted: leaving your phone
              offline all night does not earn more.
            </li>
          </ul>
          <p className={text}>
            To test it, turn on airplane mode, turn off Wi-Fi or use the Network tab
            (Network → Offline) of your developer tools.
          </p>
          <p className="m-0 rounded-xl bg-(--gray-50) p-3 text-[0.8rem] leading-normal text-(--gray-600)">
            <strong>App closed?</strong> It then cannot check your connection. After
            more than {UNOBSERVED_GAP_THRESHOLD_MS / 60000} minutes without being able
            to, it asks you on your return whether you stayed offline: this time only
            counts if you answer yes, up to {UNOBSERVED_OFFLINE_CREDIT_CAP_MS / 3600000}{" "}
            h per absence.
          </p>
          <p className="m-0 rounded-xl bg-(--gray-50) p-3 text-[0.8rem] leading-normal text-(--gray-600)">
            <strong>While you were away.</strong> After more than{" "}
            {ABSENCE_REPORT_MIN_MS / 60000} minutes away from the game, a window sums up
            what happened when you return: your planets&apos; production, completed
            constructions, arrived flights, new inhabitants and unlocked achievements.
            If the app had to ask whether you stayed offline, the summary comes after
            your answer. It is not kept once closed.
          </p>
        </HelpSection>

        <HelpSection icon="🏗️" title="Construction">
          <ul className={list}>
            <li className={bullet}>One construction at a time.</li>
            <li className={bullet}>
              Each level takes up one field of the planet and costs metal and
              Offlinium. The more it costs, the longer it takes.
            </li>
            <li className={bullet}>
              Speeding up costs 1 ⬡ per {SPEED_UP_MS_PER_OFFLINIUM / 1000} seconds
              saved: one hour offline pays for one hour of construction.
            </li>
            <li className={bullet}>Cancelling refunds the whole cost.</li>
            <li className={bullet}>
              From a building&apos;s sheet, “Demolish one level” takes it down one level
              right away: the cost of that level is returned and its field freed.
            </li>
          </ul>
          <p className={text}>
            In Surface view, tap a building to build or upgrade it; the green arrow
            marks those you can upgrade right away. The planet is drawn next to its
            name, in both views (Surface and List), with the planetary leader below:
            tap their badge to open the famous inhabitants. The pencil next to the name
            renames the planet shown.
          </p>
          <p className={text}>
            In every rename window (planet, star, famous inhabitant), the 🎲 dice
            suggests a random name. Roll as often as you like: nothing is saved until
            you confirm.
          </p>
        </HelpSection>

        <HelpSection icon="🎖️" title="Achievements and rewards">
          <ul className={list}>
            <li className={bullet}>
              Each achievement gives Offlinium once, according to its tier:{" "}
              {Object.entries(ACHIEVEMENT_REWARDS)
                .map(
                  ([tier, reward]) =>
                    `${achievementTierLabel(tier as AchievementTier)} ${format(reward)} ⬡`,
                )
                .join(", ")}
              .
            </li>
            <li className={bullet}>
              Claim the reward in the Achievements tab. The laboratory does not
              increase it.
            </li>
            <li className={bullet}>
              An unlocked achievement stays unlocked, even if you demolish a building or
              lose inhabitants.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏆" title="Score">
          <ul className={list}>
            <li className={bullet}>
              1 point per 1,000 resources invested in your empire: every building level
              built, on all your planets, every colony founded and the metal given to
              the Dyson sphere.
            </li>
            <li className={bullet}>
              Offlinium, rarer, counts double: 1,000 ⬡ are worth 2 points.
            </li>
            <li className={bullet}>
              The score follows what you own: a demolished level, and so refunded,
              removes its points.
            </li>
            <li className={bullet}>
              Your radar signals carry your current score, to compare your progress
              with other players.
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>

      <HelpGroup title="Your planet">
        <HelpSection icon="🏭" title="Buildings">
          <p className={text}>
            Requirements are met planet by planet. A building already built can always
            be upgraded.
          </p>
          <BuildingList requiresLabel="Requires:" />
          <p className={text}>
            The palace has a single level and you build only one, on the planet of your
            choice. It is the only building that also costs food.
          </p>
        </HelpSection>

        <HelpSection icon="🏞️" title="Life on the surface">
          <ul className={list}>
            <li className={bullet}>
              Your inhabitants walk in front of the buildings: one for every{" "}
              {INHABITANTS_PER_WALKER} inhabitants, at least one and at most{" "}
              {MAX_WALKERS}. Tap the leader or a famous inhabitant to find out who they
              are.
            </li>
            <li className={bullet}>
              Buildings come to life. They slow down when energy or staff run short,
              and stop when there is none left at all. The reactor, which produces
              energy, depends only on staff.
            </li>
            <li className={bullet}>
              The rocket leaves the spaceport while a ship from that planet is in
              flight: colonization, cargo or exploration.
            </li>
            <li className={bullet}>
              These animations are turned off if your device asks for reduced motion.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="⚡" title="Energy and staff">
          <ul className={list}>
            <li className={bullet}>
              Buildings use energy. The reactor produces it, and each level built adds{" "}
              {SOLAR_ENERGY_PER_LEVEL} solar energy.
            </li>
            <li className={bullet}>
              Physicists and the Dyson sphere increase the energy produced.
            </li>
            <li className={bullet}>
              Buildings also need inhabitants to run (except the habitat).
            </li>
            <li className={bullet}>
              When energy or staff run short, all production slows down in the same
              proportion.
            </li>
            <li className={bullet}>
              Even without any building, the planet still produces{" "}
              {BASE_METAL_PER_HOUR} metal and {BASE_FOOD_PER_HOUR} food per hour.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="📦" title="Storage">
          <p className={text}>
            Metal and food are stored in the depot: without it, metal is capped at{" "}
            {format(BASE_STORAGE_CAPACITY)} and food at{" "}
            {format(BASE_STORAGE_CAPACITY * FOOD_STORAGE_RATIO)}, and each level
            multiplies these capacities by {format(STORAGE_CAPACITY_FACTOR)}. Beyond
            that, what is produced is lost. Offlinium is never capped.
          </p>
        </HelpSection>

        <HelpSection icon="👥" title="Population">
          <ul className={list}>
            <li className={bullet}>
              The habitat sets the maximum number of inhabitants: each level houses
              more.
            </li>
            <li className={bullet}>
              As long as there is room and food, the population grows in real time.
            </li>
            <li className={bullet}>
              Each inhabitant eats {FOOD_PER_INHABITANT_PER_HOUR} unit of food per hour:
              without a large enough farm, the population ends up shrinking.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏮" title="Feast">
          <p className={text}>
            Too much food in reserve? Give a feast from the Planet page.
          </p>
          <ul className={list}>
            <li className={bullet}>
              It costs {FEAST_MEAL_HOURS} h of meals for the whole population, paid at
              once with the planet&apos;s food.
            </li>
            <li className={bullet}>
              The planet produces {formatPercent(FEAST_METAL_BONUS)} more metal for{" "}
              {FEAST_DURATION_MS / 3600000} h, even with the app closed.
            </li>
            <li className={bullet}>
              Only one feast at a time per planet. Lanterns then float above the surface.
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>

      <HelpGroup title="Beyond">
        <HelpSection icon="👑" title="Famous inhabitants">
          <p className={text}>
            A planetary leader guides your colony from day one. Then, each week spent
            on the planet, a new inhabitant stands out. Find them in the Inhabitants
            tab to give them a name, a title and a story. A green badge marks those
            still waiting for theirs.
          </p>
          <ul className={list}>
            <li className={bullet}>
              Each inhabitant of the week, like each survivor, has a specialty that
              gives +5% to their planet: geologist (metal), agronomist (food),
              physicist (energy), engineer (construction speed), logistician (depot
              and cargo), doctor (growth), pilot (flight speed). Researchers add +5%
              Offlinium to the whole empire.
            </li>
            <li className={bullet}>
              Bonuses of the same specialty add up: three geologists on one planet
              means +15% metal.
            </li>
            <li className={bullet}>
              They arrive on the home planet. From their sheet, send them to live on a
              colony: their bonus follows them. The Population panel lists each
              planet&apos;s specialists.
            </li>
            <li className={bullet}>
              {BASE_WEEKLY_SLOTS} slots for inhabitants of the week at first. When
              they are all taken, the following weeks wait: unlock a slot with the food
              of the planet shown ({format(getSlotCost(0))} for slot #
              {BASE_WEEKLY_SLOTS + 1}, then {format(SLOT_COST_FACTOR)} times more each
              time), and the waiting inhabitant arrives at once. No limit on the
              number.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🏛️" title="Nation">
          <p className={text}>
            The palace opens the Nation tab. Its planet becomes the capital, and its
            planetary leader the head of state.
          </p>
          <ul className={list}>
            <li className={bullet}>
              Choose a name, a motto and a regime. They give no bonus: follow your
              imagination.
            </li>
            <li className={bullet}>
              Draw the flag on a grid of {FLAG_WIDTH} × {FLAG_HEIGHT} pixels, from a
              pattern, at random or from scratch. It then flies over the palace.
            </li>
            <li className={bullet}>
              The calling card brings together the flag and the figures of your empire
              in a picture to share or download. It is made on your device: nothing is
              sent without you.
            </li>
            <li className={bullet}>
              If you demolish the palace, the nation is hidden. Rebuild it, here or
              elsewhere, to find it just as it was.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="☀️" title="Planetary system">
          <p className={text}>
            The spaceport opens the System tab, organized in three panels:
          </p>
          <ul className={list}>
            <li className={bullet}>
              <strong>Map</strong>: the systems and their planets, with their distance,
              temperature and fields. Colonists leave from a free planet&apos;s sheet.
              The pencil next to a system&apos;s name renames its star once the system
              is open: free planets take the new name, yours keep their own.
            </li>
            <li className={bullet}>
              <strong>Flights</strong>: ships on their way (their number shows on the
              panel), the latest reports, sending a cargo and exploring the unknown.
            </li>
            <li className={bullet}>
              <strong>Dyson</strong>: the sphere&apos;s construction site.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🚀" title="Expeditions and colonies">
          <ul className={list}>
            <li className={bullet}>
              Each spaceport level reaches {format(SPACEPORT_RANGE_AU_PER_LEVEL)} AU
              further from its planet. Planets out of range are faded on the map.
            </li>
            <li className={bullet}>
              No ship (colonization, cargo or exploration) leaves a planet whose
              spaceport is under construction: wait for the work to finish or leave
              from another planet.
            </li>
            <li className={bullet}>
              <strong>Neighboring systems</strong>: the star map shows 4 systems around
              yours. Beyond level {INTERSTELLAR_BASE_LEVEL}, each spaceport level opens
              one more system. These flights last {FLIGHT_MS_PER_LY / 3600000} h per
              light-year and cost {COLONIZATION_FUEL_PER_LY} ⬡ (colonization) or{" "}
              {CARGO_FUEL_PER_LY} ⬡ (cargo) per light-year.
            </li>
            <li className={bullet}>
              <strong>Colonization</strong>: {format(COLONIZATION_COST.metal)} metal,{" "}
              {format(COLONIZATION_COST.food)} food, {COLONISTS_PER_SHIP} colonists and{" "}
              {COLONIZATION_FUEL_PER_AU} ⬡ of fuel per AU. The colony starts with its
              colonists, a small stock and its own governor. The number of colonies is
              not limited.
            </li>
            <li className={bullet}>
              <strong>Cargo</strong>: carries metal and food to one of your planets, up
              to {format(CARGO_CAPACITY_PER_LEVEL)} units per spaceport level, for{" "}
              {CARGO_FUEL_PER_AU} ⬡ per AU. It is prepared in the Flights panel, or with
              “Send a cargo here” on the destination&apos;s sheet.
            </li>
            <li className={bullet}>
              The flight lasts {FLIGHT_MS_PER_AU / 3600000} h per AU (
              {MIN_FLIGHT_MS / 60000} min at least), in real time.
            </li>
            <li className={bullet}>
              Each planet has its own reserves, population and construction site;
              Offlinium is shared. Switch from one to another with the selector above
              the resources.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🔆" title="Dyson sphere">
          <ul className={list}>
            <li className={bullet}>
              A construction site for the whole empire, around the star of your home
              planet. It is in the System tab, Dyson panel, and opens when a spaceport
              reaches level {DYSON_SPACEPORT_LEVEL}.
            </li>
            <li className={bullet}>
              It only takes metal: a way to use what a full depot would let go to
              waste. You give the metal of the planet shown at the top of the screen,
              whichever it is, and the gift is final.
            </li>
            <li className={bullet}>
              {DYSON_STAGES} stages: the first costs {format(getDysonStageCost(1))}{" "}
              metal, each next one more and more, {format(DYSON_TOTAL_COST)} in all.
            </li>
            <li className={bullet}>
              Each stage adds {Math.round(DYSON_ENERGY_PER_STAGE * 100)}% to the energy
              produced by the planets of this system. Those of neighboring systems have
              another star: they get none of it.
            </li>
            <li className={bullet}>
              The sphere is built in plain sight around the star, in the sky of the
              Surface view and on the system map. Three achievements mark its progress.
              Once the sphere is complete, your civilization harnesses all the energy
              of its star: that is type II on the Kardashev scale.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🗺️" title="Empire">
          <p className={text}>
            The Empire tab brings all your planets together on a single screen,
            without switching from one to another.
          </p>
          <ul className={list}>
            <li className={bullet}>
              <strong>Empire total</strong>: metal, food, energy and population of all
              your planets added up, with production per hour. Offlinium, shared by the
              whole empire, is counted once. The Dyson sphere&apos;s stage shows there
              from the first gift.
            </li>
            <li className={bullet}>
              <strong>Each planet</strong>: its stocks against its depot&apos;s
              capacity, its production per hour, its energy and its population. Food is
              counted net: production minus what the inhabitants eat.
            </li>
            <li className={bullet}>
              An orange box flags a problem: a full depot (extra production is lost),
              an energy deficit or food going down.
            </li>
            <li className={bullet}>
              “Open the planet” shows that planet in the Planet tab.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="🌌" title="Explore the unknown">
          <ul className={list}>
            <li className={bullet}>
              From the Flights panel of the System tab, send a ship beyond the maps:{" "}
              {EXPLORATION_FUEL} ⬡ of fuel, back in {EXPLORATION_DURATION_MS / 3600000}{" "}
              h in real time (less with pilots). One exploration at a time.
            </li>
            <li className={bullet}>
              On return, without a radar: nothing ({EXPLORATION_CHANCES.nothing}%),
              metal ({EXPLORATION_CHANCES.metal}%), Offlinium (
              {EXPLORATION_CHANCES.offlinium}%), a wreck with a little of both (
              {EXPLORATION_CHANCES.wreck}%) or a survivor (
              {EXPLORATION_CHANCES.survivor}%).
            </li>
            <li className={bullet}>
              The radar of the departure planet guides the ship: each level lowers the
              odds of coming back empty by {Math.round((1 - RADAR_EMPTY_FACTOR) * 100)}%,
              in favor of the other finds. At level 5, they drop to{" "}
              {formatChance(getExplorationChances(5).nothing)}.
            </li>
            <li className={bullet}>
              The metal found grows with the departure spaceport and can exceed the
              depot&apos;s capacity.
            </li>
            <li className={bullet}>
              {BASE_RESCUE_SLOTS} survivor slots at first; when they are all taken, a
              wreck replaces the survivor found. Survivors do not count among the
              inhabitants of the week.
            </li>
            <li className={bullet}>
              Each extra slot is unlocked with the food of the departure planet:{" "}
              {format(getSlotCost(0))} for slot #{BASE_RESCUE_SLOTS + 1}, then{" "}
              {format(SLOT_COST_FACTOR)} times more each time ({format(getSlotCost(1))},{" "}
              {format(getSlotCost(2))}…). So the depot must grow to store enough food.
              No limit on the number.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="📡" title="Radar and signals">
          <ul className={list}>
            <li className={bullet}>
              The radar opens the Communications tab. Send a signal: choose the planet
              and write your message ({getRadarMessageLength(1)} characters per radar
              level). Only its planetary leader signs it: that is the role of the
              leader, who has no specialty.
            </li>
            <li className={bullet}>
              The radar is also useful beyond messages: it guides the explorations
              leaving its planet, which come back empty less often at each level (see
              “Explore the unknown”).
            </li>
            <li className={bullet}>
              The signal becomes a code and a QR code. Pass them on however you like:
              message, email, social network, a screen shown to a friend…
            </li>
            <li className={bullet}>
              To pick up another player&apos;s signal, paste their code or take a photo
              of their QR code in the Receive tab. It joins your log, with its
              author&apos;s portrait.
            </li>
            <li className={bullet}>
              No server is involved. The code is encoded, not encrypted: put nothing
              personal in a message.
            </li>
          </ul>
        </HelpSection>

        <HelpSection icon="💾" title="Your data">
          <ul className={list}>
            <li className={bullet}>No account and no server: everything stays on your device.</li>
            <li className={bullet}>The game is saved automatically.</li>
            <li className={bullet}>
              From the Account tab, export a backup to keep it or move it to another
              device.
            </li>
            <li className={bullet}>
              Clearing the browser&apos;s data also erases the game, and a browser
              short on space may delete some. Offliner asks the browser to protect your
              data; the Account tab shows whether it agreed.
            </li>
            <li className={bullet}>A reminder appears after 7 days without a backup.</li>
            <li className={bullet}>
              Offliner anonymously counts the tabs opened and the external links
              clicked, without cookies or identifiers and without anything from your
              game. You can turn this off in the Account tab, under “Audience
              measurement”.
            </li>
          </ul>
        </HelpSection>
      </HelpGroup>
    </Card>
  );
}
