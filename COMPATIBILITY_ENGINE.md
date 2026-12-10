# TechBoto — Compatibility Engine

## 1. Purpose and hard rules

The compatibility checker answers one question: **will this product work with the devices and setup the user already has?** It answers with verified specifications and explicitly defined rules. It is deterministic: the same product, the same device profile and the same rules always produce the same result.

Hard rules (non-negotiable):

1. **No AI decides compatibility.** No chatbot, no model, no probabilistic inference. Rules are rows in `compatibility_rules`; the engine evaluates them.
2. **Never treat missing information as compatibility.** If a required fact is unknown, the feature result is **Unknown**, and the overall result can never be Compatible.
3. **A mandatory failure is decisive.** If any mandatory feature is Incompatible, the overall result is Incompatible — regardless of how well everything else scores.
4. **Every result is explained.** Each feature result carries a plain-language explanation. No bare verdicts.
5. **A fit score is not a probability.** A weighted fit score (0–100) may be shown where meaningful. It is labelled "fit score" and its weights are published. It never appears as "X% chance it works".

## 2. The four statuses

| Status | Meaning | Colour | When it is used |
| --- | --- | --- | --- |
| **Compatible** | The product meets this requirement. | Green `#15803D` | The rule evaluated and passed. |
| **Conditional** | It works, but only under a stated condition. | Amber `#B45309` | The rule passed with a condition (e.g. needs an adapter, a firmware update, or a specific setting). The condition is named in the explanation. |
| **Incompatible** | The product does not meet this requirement. | Red `#C81E1E` | The rule evaluated and failed. |
| **Unknown** | There is not enough verified information to decide. | Neutral slate `#64748B` | The product spec or the device spec needed by the rule is missing or unverified. |

## 3. How a check runs

```
User input / saved device profile
        │
        ▼
┌─────────────────────────┐
│ 1. Resolve the device   │  Select a saved device profile, or a product
│    profile              │  from the database, or enter specs manually.
│                         │  Only specs the rules need are requested.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 2. Load the product     │  Verified specs from product_specifications.
│    specs                │  Unverified specs are treated as unknown.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 3. Load the rules       │  Active rule versions (status = 'active')
│                         │  for the product's category and product
│                         │  type, ordered by feature.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 4. Evaluate each rule   │  One feature result per rule:
│                         │  status + explanation. See §4.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 5. Overall assessment   │  Mandatory-failure rule, then worst-feature
│                         │  rule. See §5.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 6. Optional fit score   │  Weighted score over evaluated features only.
│                         │  See §6.
└───────────┬─────────────┘
            ▼
┌─────────────────────────┐
│ 7. Save + present       │  Frozen snapshots of device/product specs,
│                         │  rules version, results. Shareable URL.
└─────────────────────────┘
```

The engine is a pure function: `(productSpecs, deviceSpecs, rules) → CompatibilityResult`. It has no side effects and no database access of its own — the Route Handler loads the data and passes it in. This makes the engine unit-testable in isolation.

## 4. Rule types and evaluation

Rules are stored in `compatibility_rules` (see [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)). Each rule has a `rule_type`, an `expected_value` (JSON) and an `is_mandatory` flag.

| Rule type | Expected value shape | Pass condition | Example |
| --- | --- | --- | --- |
| `exact_match` | `{ "value": "USB-C" }` | Device value equals expected value | Host connection must be USB-C |
| `set_includes` | `{ "values": ["Windows 11", "macOS 14"] }` | Device value is one of the listed values | OS support includes the user's OS |
| `set_intersects` | `{ "values": ["Matter", "Zigbee"] }` | Device set and expected set share at least one value | Hub and device share a protocol |
| `numeric_min` | `{ "min": 65 }` | Device number ≥ min | Power delivery ≥ 65 W |
| `numeric_max` | `{ "max": 2 }` | Device number ≤ max | At most 2 external displays needed |
| `numeric_range` | `{ "min": 10, "max": 100 }` | Device number within range | Capacity requirement within range |
| `boolean_required` | `{ "value": true }` | Device boolean equals expected | Thunderbolt support required |

**Evaluation outcomes per rule:**

- **Pass → Compatible** (or **Conditional** if the rule defines a `conditional_text` and the pass depends on a stated condition — e.g. "works with the optional adapter, sold separately").
- **Fail → Incompatible**, unless the rule is defined as conditional-on-failure (not used at launch — keep the model simple).
- **Missing input** (either side has no verified value for the feature) → **Unknown**.

Numeric comparisons use canonical units stored in the database (watts, Gbps, millimetres). Unit conversion happens at display time, never inside a rule.

## 5. Overall assessment

Applied in this order:

1. **Any mandatory feature Incompatible → overall Incompatible.** The explanation names the failed mandatory feature(s) first.
2. **Any mandatory feature Unknown → overall at most Conditional.** The product cannot be called Compatible while a mandatory requirement is unverified. If any feature is also Incompatible (non-mandatory), the overall result is Incompatible per rule 1 only if that feature is mandatory — otherwise rule 3 applies.
3. **Otherwise, the worst feature status governs:** Incompatible (non-mandatory) → overall Conditional if no mandatory failure exists? No — keep it strict and simple:
   - Any feature **Incompatible** → overall **Incompatible**, unless the only failures are non-mandatory *and* the product still meets every mandatory requirement and the failure is a "nice-to-have" feature. In that case the overall result is **Conditional** with the limitation explained. The distinction between mandatory and optional is the rule's `is_mandatory` flag — the engine does not invent it.
   - Any feature **Conditional** → overall at most **Conditional**.
   - Any feature **Unknown** → overall at most **Conditional**.
   - All features **Compatible** → overall **Compatible**.

In short, the overall status is the worst feature status, with mandatory Incompatible always forcing Incompatible and mandatory Unknown always preventing Compatible. The exact precedence is implemented in `src/lib/compatibility/engine.js` and covered by unit tests for every combination.

## 6. Fit score (optional, never a probability)

Where a category benefits from it, a weighted fit score is computed:

```
score = round( 100 × Σ(weight × featurePoints) / Σ(weight) )
```

- Feature points: Compatible = 1, Conditional = 0.5, Incompatible = 0, Unknown = 0 — and Unknown features count in the denominator. An unverified feature is not compatible, so a check with one Compatible and nine Unknown features scores 10, not 100. Skipped rules (the user does not need the feature) produce no feature result and stay out of the score entirely.
- Weights come from `compatibility_rules.weight` (default 1.00) and are published on the methodology page.
- The score is displayed as "Fit score: 82 / 100" with the breakdown of what was assessed (e.g. "6 compatible · 1 conditional · 0 incompatible · 5 unknown, of 12 assessed") and the text "A fit score is a weighted summary of the features assessed. Features we could not verify count as 0, so unproven is never compatible. It is not a probability that the product will work." The score is never shown without the overall status. It is shown whenever at least one feature was assessed, including when the overall status is Incompatible — the failed feature scores 0 and pulls the score down honestly — and is null only when nothing was assessed.

## 7. Category workflows

The checker asks only for information the rules need. Each category has a workflow definition in `src/lib/compatibility/workflows.js` (data, not hard-coded UI).

### 7.1 Computer accessories

Asked about: existing computer model (select from database where possible), operating system, USB-C capabilities, Thunderbolt support and version, display requirements (number of external displays, resolution), power delivery requirements, number of USB ports needed.

Typical rules: host connection match (mandatory), Thunderbolt version (mandatory when the product requires it), power delivery ≥ requirement (mandatory), max displays ≥ requirement (mandatory), OS support includes user's OS (mandatory), USB standard (conditional if the product works at a lower speed).

### 7.2 NAS and storage

Asked about: existing NAS model (select from database where possible), drive compatibility (form factor, interface), capacity requirements, RAID configuration, network requirements (port speed, number of ports).

Typical rules: drive interface match (mandatory), drive form factor supported (mandatory), capacity within maximum (mandatory), RAID mode supported (mandatory when the user requires a specific mode), network speed ≥ requirement (conditional — works, slower).

### 7.3 Photography

Asked about: camera model (select from database), lens mount, sensor format, autofocus requirements, other equipment (flash, battery grip, memory card type).

Typical rules: lens mount match (mandatory), sensor format coverage (mandatory for full-frame lenses on crop bodies — conditional with crop factor explained), autofocus protocol support (mandatory when required), memory card type supported (mandatory).

### 7.4 Smart home

Asked about: existing smart hub (select from database), communication protocols in use, Wi-Fi requirements, Matter support, existing ecosystem (e.g. Apple Home, Google Home, Alexa).

Typical rules: shared protocol exists (mandatory), Matter support when required (mandatory), hub required vs hub present (conditional — works with an additional hub), ecosystem compatibility (conditional — works with limitations, named).

### 7.5 Assistive technology

Asked about: existing equipment, operating system, connection requirements (USB, Bluetooth, switch interface), required accessibility functions, software and hardware requirements.

Typical rules: connection type match (mandatory), OS support (mandatory), required function present (mandatory), switch/eye-tracking interface match (mandatory when the user depends on it). Extra care: Unknown is used liberally here — an unverified accessibility claim is never presented as compatible.

## 8. What the user sees

A compatibility result page shows:

1. **Overall status** — one of the four statuses, with a one-sentence summary.
2. **Feature-by-feature table** — each feature, its status badge, and its explanation. Mandatory features are marked.
3. **Fit score** (where applicable) with the "not a probability" note.
4. **What to check before buying** — the Unknown items listed as explicit questions (e.g. "Confirm your laptop's Thunderbolt version — the manufacturer lists it in the specifications").
5. **Sources** — the product specs used, with links to the product page and the methodology page.
6. **Share / save** — shareable link; signed-in users can save the check to their account.

Anonymous checks are allowed and shareable. **No personal data is stored in a check result, by design** (DATABASE_SCHEMA.md §2.12): the stored snapshots contain specification values only — no names, emails, IP addresses or free-text identifiers. The device `name` field in the check request is display-only and is dropped before the insert; when a saved device profile is used, its specs are snapshotted, not its user-given name. Anonymous rows have `user_id NULL` and are not linked to any identity. Each result is addressed by a 256-bit random token (`public_id`), not a short guessable id, and anonymous results are returned only through the `SECURITY DEFINER` lookup function — the table has no public `SELECT` policy and there is no list endpoint, so results cannot be enumerated. The lookup endpoint is rate-limited.

## 9. Testing requirements

The engine must have unit tests for:

- Every rule type, pass and fail.
- Missing input on either side → Unknown.
- Mandatory failure → overall Incompatible, regardless of other features.
- Mandatory Unknown → overall never Compatible.
- Fit score: Unknown features count as 0 and are included in the denominator; weights applied; score shown whenever at least one feature was assessed, including when overall is Incompatible; null only when nothing was assessed.
- Edge cases: empty rule set (overall Unknown, with an explanation that no rules exist for this product type yet — never a default Compatible), rules referencing specs the product does not have, device profiles with extra specs the rules ignore.

Test data uses invented fixtures inside the test files only — never real product names, and never committed as product data.

## 10. Governance

- Rules are created and edited in the admin dashboard, and reviewed before activation (`status = 'active'`). A rule change is a content change, not a code deploy — but rule versions are immutable once active: editing a rule creates a new version row (see DATABASE_SCHEMA.md §2.10), and rule changes are logged in `admin_audit_log` (see [SECURITY.md](SECURITY.md)).
- Each saved check stores the evaluated rule version IDs (`rule_version_ids`), a frozen snapshot of the exact rules evaluated (`rules_snapshot`) and its hash (`rules_version_hash`), so an old result can always be explained against the rules that produced it — even if the rules have since changed.
- Methodology is published at `/methodology` (Sanity) and linked from every result page.
