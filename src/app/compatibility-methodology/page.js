import Link from "next/link";
import { SITE } from "@/lib/site-config";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "Compatibility Methodology",
  description:
    "How TechBoto checks compatibility: deterministic rules applied to verified specifications, four statuses, and a fit score that is a weighted summary — never a probability.",
  alternates: {
    canonical: "/compatibility-methodology",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Compatibility Methodology — the real deterministic rule engine,
 * described for readers. Four statuses (Compatible, Conditional,
 * Incompatible, Unknown), rule types, overall assessment, and the
 * fit score formula, all from COMPATIBILITY_ENGINE.md. Nothing
 * here is decided by an AI model.
 * @returns {import("react").ReactElement}
 */
export default function CompatibilityMethodologyPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Compatibility Methodology"
      intro="The compatibility checker answers one question: will this product work with the devices and setup you already have? This page explains exactly how it reaches its answer — the rules, the four possible results, and the limits of what it can know."
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "what-the-checker-does", label: "What the checker does" },
        { id: "the-four-statuses", label: "The four statuses" },
        { id: "how-a-check-runs", label: "How a check runs" },
        { id: "rule-types", label: "Rule types" },
        { id: "overall-result", label: "The overall result" },
        { id: "fit-score", label: "The fit score" },
        { id: "what-it-cannot-tell-you", label: "What it cannot tell you" },
        { id: "rules-and-versions", label: "Rules and versions" },
        { id: "data-and-privacy", label: "Data and privacy" },
      ]}
    >
      <PolicySection id="what-the-checker-does">
        What the checker does
      </PolicySection>
      <PolicyParagraph>
        The checker compares a detailed product&apos;s verified
        specifications against your existing setup —
        ecosystem (Alexa, Apple Home, Google Home, SmartThings) and
        protocols (Matter, Thread, Zigbee, Z-Wave) — using explicit
        rules written for that product&apos;s type. Basic listings
        have no verified specifications, so they are never given a
        compatibility verdict: the honest result for them is
        Unknown until they graduate to a detailed profile. It is
        deterministic: the same product, the same device details and
        the same rules always produce the same result. No AI, chatbot
        or model decides compatibility, and no result is guessed.
        Try it on the{" "}
        <Link href="/compatibility" className={linkClass}>
          compatibility checker
        </Link>
        .
      </PolicyParagraph>

      <PolicySection id="the-four-statuses">The four statuses</PolicySection>
      <PolicyParagraph>
        Every feature checked gets one of four results — and the
        overall result is one of the same four:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Compatible</strong> — the
          product meets this requirement. The rule was evaluated and
          passed.
        </li>
        <li>
          <strong className="text-ink">Conditional</strong> — it
          works, but only under a stated condition, such as needing an
          adapter, a firmware update or a specific setting. The
          condition is named in the explanation.
        </li>
        <li>
          <strong className="text-ink">Incompatible</strong> — the
          product does not meet this requirement. The rule was
          evaluated and failed.
        </li>
        <li>
          <strong className="text-ink">Unknown</strong> — there is
          not enough verified information to decide. The product
          specification or the device detail the rule needs is
          missing or unverified. Missing information is never treated
          as compatible.
        </li>
      </ul>

      <PolicySection id="how-a-check-runs">How a check runs</PolicySection>
      <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          Your device is resolved — from a saved device profile, or
          from the details you enter. Only the details the rules need
          are asked for.
        </li>
        <li>The product&apos;s verified specifications are loaded.</li>
        <li>
          The active rules for the product&apos;s category and type
          are loaded.
        </li>
        <li>
          Each rule is evaluated, producing one feature result with a
          plain-language explanation.
        </li>
        <li>The overall result is worked out from the feature results.</li>
        <li>A fit score is computed where it is meaningful.</li>
        <li>
          The result is presented with its explanations, and can be
          shared with a link.
        </li>
      </ol>

      <PolicySection id="rule-types">Rule types</PolicySection>
      <PolicyParagraph>
        Rules come in a small number of types, each with a clear pass
        condition:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Exact match</strong> — the
          value must equal the expected value, for example the lock
          must support the door thickness and handing of your door.
        </li>
        <li>
          <strong className="text-ink">Set includes</strong> — the
          value must be one of a listed set, for example your
          ecosystem must be one the product supports.
        </li>
        <li>
          <strong className="text-ink">Set intersects</strong> — the
          device and the product must share at least one value, for
          example a NAS and a drive sharing an interface and form factor.
        </li>
        <li>
          <strong className="text-ink">Numeric minimum</strong> — the
          number must be at least the minimum, for example a
          thermostat&apos;s supported heating load or a hub&apos;s
          device limit.
        </li>
        <li>
          <strong className="text-ink">Numeric maximum</strong> — the
          number must be at most the maximum, for example a smart
          plug&apos;s maximum load for the appliance you connect.
        </li>
      </ul>
      <PolicyParagraph>
        Each rule is also marked mandatory or not. A mandatory rule
        covers a requirement the product cannot work without; other
        rules cover features that are useful but not essential.
      </PolicyParagraph>

      <PolicySection id="overall-result">The overall result</PolicySection>
      <PolicyParagraph>
        The overall result is the worst feature result, with two
        guardrails: any mandatory feature that is Incompatible makes
        the overall result Incompatible, and any mandatory feature
        that is Unknown prevents an overall Compatible — a product
        cannot be called compatible while a mandatory requirement is
        unverified. A non-mandatory failure on its own makes the
        overall result Conditional, with the limitation explained,
        rather than Incompatible.
      </PolicyParagraph>

      <PolicySection id="fit-score">The fit score</PolicySection>
      <PolicyParagraph>
        Where it is meaningful, a weighted fit score from 0 to 100 is
        shown alongside the overall result. It is computed as 100
        times the weighted sum of feature points divided by the total
        weight. Feature points are: Compatible 1, Conditional 0.5,
        Incompatible 0, Unknown 0 — and Unknown features count in the
        denominator, so a check with one Compatible feature and nine
        Unknown features scores 10, not 100. Features you do not need
        produce no result and stay out of the score entirely.
      </PolicyParagraph>
      <PolicyParagraph>
        The fit score is a weighted summary of the features that
        could be checked. It is not a probability that the product
        will work, and it is never shown without the overall status.
        It is shown whenever at least one feature was assessed —
        including when the overall result is Incompatible.
      </PolicyParagraph>

      <PolicySection id="what-it-cannot-tell-you">
        What it cannot tell you
      </PolicySection>
      <PolicyParagraph>
        The checker can only work with verified information. Where a
        rule has no answer — because the product has no rule for that
        type yet, or because a specification is missing — the result
        is Unknown, and the page lists the Unknown items as explicit
        questions to confirm with the manufacturer. Regional
        variants matter: voltage, plug type, Z-Wave frequency region
        and cloud server region are recorded per variant, so a model
        verified in one country is never assumed to work worldwide.
        A few known rough edges exist today: some newer standards
        cannot yet be represented exactly in our data, so they are
        handled conservatively rather than guessed. Those limits are
        documented here rather than hidden, and they improve as the
        rules and definitions grow.
      </PolicyParagraph>

      <PolicySection id="rules-and-versions">
        Rules and versions
      </PolicySection>
      <PolicyParagraph>
        Rules are versioned. An active rule version is never edited in
        place — a change creates a new version, and old versions are
        kept, so any past result can be traced to the rules that
        produced it. Rules are written from manufacturer
        documentation and the product&apos;s verified specifications,
        and are reviewed before they become active.
      </PolicyParagraph>

      <PolicySection id="data-and-privacy">Data and privacy</PolicySection>
      <PolicyParagraph>
        Compatibility checks are anonymous by design. A stored check
        contains specification values only — no names, emails, IP
        addresses or free-text identifiers — and anonymous results are
        addressed by a long random token, not a guessable id, and can
        only be opened through that link. If you are signed in and
        choose to save a device or a check, it is stored under your
        account and visible only to you. How personal data is handled
        is covered by the{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
