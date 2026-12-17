import { AUTHOR_GITHUB_URL, CONTACT_EMAIL } from "../../utils/constants";
import { Section } from "./shared";
import { AUTHOR, CURRENT_YEAR, link, text } from "./styles";

/** English translation of the legal notice; the French version prevails. */
export default function LegalNoticeEn() {
  return (
    <div className="mt-1 flex flex-col">
      <p className={`${text} mt-2 italic`}>
        This is a translation of the French legal notice, provided for convenience. In
        case of difference, the French version prevails.
      </p>

      <Section title="Publisher">
        <p className={text}>
          Offliner is published on a personal, non-professional basis by {AUTHOR},
          director of publication. In accordance with article 1-1, II of French law
          no. 2004-575 of 21 June 2004 on confidence in the digital economy, the
          publisher&apos;s contact details have been given to the host and are not made public.
        </p>
        <p className={text}>
          Contact: by email at{" "}
          <a className={`${link} wrap-anywhere`} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          , or through the publisher&apos;s GitHub profile,{" "}
          <a className={link} href={AUTHOR_GITHUB_URL} target="_blank" rel="noreferrer">
            github.com/SylvainAlx
          </a>
          .
        </p>
      </Section>

      <Section title="Host">
        <p className={text}>
          Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States —{" "}
          <a className={link} href="https://vercel.com" target="_blank" rel="noreferrer">
            vercel.com
          </a>
          .
        </p>
      </Section>

      <Section title="Intellectual property">
        <p className={text}>
          © {CURRENT_YEAR} {AUTHOR}. All rights reserved. Offliner&apos;s code, texts
          and graphics are protected by copyright: any reproduction, modification or
          reuse without written permission is prohibited.
        </p>
      </Section>

      <Section title="Personal data">
        <p className={text}>
          Offliner works without an account and without a game server. Your game, your
          nickname and your offline history are stored only on your device (the
          browser&apos;s local storage); the game never sends them to the publisher.
          The game uses neither cookies nor advertising.
        </p>
        <p className={text}>
          <strong>Audience measurement:</strong> to know how many people use Offliner
          and which tabs are used, the app counts visits with Matomo, a tool I host
          myself on <span className="wrap-anywhere">stats.alx-solutions-numeriques.fr</span>.
          What is counted: the page opened, the address of the external links you
          click, the type of device, the browser, the screen size and an approximate
          location derived from the IP address, which is anonymized. No cookie or
          identifier is stored, nothing links this data to your game or your nickname,
          and it is neither sold nor passed on to a third party. It relies on my
          legitimate interest in knowing how the game is used in order to improve it
          (article 6.1.f of the GDPR) and is kept for 25 months at most. You can object
          to it at any time in the Account tab (“Audience measurement”), and a browser
          that asks not to be tracked is respected.
        </p>
        <p className={text}>
          You can delete everything at any time from the Account tab (“Erase all
          data”) or by clearing the site&apos;s data in your browser.
        </p>
        <p className={text}>
          Like any host, Vercel may record technical connection data (IP address, date,
          page requested) to run and secure the service. See its{" "}
          <a
            className={link}
            href="https://vercel.com/legal/privacy-policy"
            target="_blank"
            rel="noreferrer"
          >
            privacy policy
          </a>
          .
        </p>
      </Section>

      <Section title="Contact and donations">
        <p className={text}>
          <strong>Data controller:</strong> {AUTHOR}, reachable at{" "}
          <span className="wrap-anywhere">{CONTACT_EMAIL}</span>.
        </p>
        <p className={text}>
          <strong>Messages:</strong> if you write to me, I receive your email address,
          the content of your message and the technical information attached to any
          email. I use them only to handle your request, answer you and fix or improve
          Offliner. This processing relies on my legitimate interest in answering the
          people who contact me and in improving the app (article 6.1.f of the GDPR).
          Please do not send me sensitive information. Messages are deleted at the
          latest 12 months after the last exchange.
        </p>
        <p className={text}>
          <strong>Donations:</strong> optional, they go through PayPal, which handles
          your information according to its{" "}
          <a
            className={link}
            href="https://www.paypal.com/fr/legalhub/paypal/privacy-full"
            target="_blank"
            rel="noreferrer"
          >
            privacy policy
          </a>{" "}
          and applies its own retention periods. I receive the information PayPal
          passes on to the recipient and use it to keep track of donations, on the
          basis of my legitimate interest in managing the sums received, and to meet
          any legal obligations. I keep it as long as needed for this follow-up, or
          longer if the law requires it.
        </p>
        <p className={text}>
          <strong>Recipients:</strong> this information is used neither for advertising
          nor for resale. Messages go through the Proton Pass alias service, from the
          Swiss company Proton (see its{" "}
          <a
            className={link}
            href="https://proton.me/pass/privacy-policy"
            target="_blank"
            rel="noreferrer"
          >
            privacy policy
          </a>
          ), then through my email provider. The European Commission recognizes that
          Switzerland offers an adequate level of protection. To find out whether other
          transfers outside the European Union take place and with which safeguards,
          write to me.
        </p>
        <p className={text}>
          <strong>Your rights:</strong> you can request access to your data, its
          rectification, its erasure or the restriction of its processing, and object
          to this processing, under the conditions set by the GDPR, by writing to the
          address above. You can also lodge a complaint with the{" "}
          <a className={link} href="https://www.cnil.fr/en" target="_blank" rel="noreferrer">
            CNIL
          </a>{" "}
          (the French data protection authority).
        </p>
      </Section>
    </div>
  );
}
