"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Compatibility-rule create/edit form (Phase 4, slice 2).
 *
 * Category, product type and feature key are the rule's identity
 * and are set once, at creation — on the edit form they are shown
 * as read-only text. Only drafts are editable; the edit form is
 * only rendered for drafts. The expected value is JSON whose shape
 * depends on the rule type (the server validates it).
 * @param {object} props
 * @param {object|null} props.rule - The rule row when editing, null
 *   when creating.
 * @param {object[]} props.categories
 * @param {object[]} props.productTypes - All types; filtered by
 *   category client-side.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function RuleForm({
  rule,
  categories,
  productTypes,
  action,
  submitLabel,
}) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !rule;
  const [categoryId, setCategoryId] = useState(
    rule?.category_id ?? categories[0]?.id ?? "",
  );
  const [ruleType, setRuleType] = useState(rule?.rule_type ?? "exact_match");
  const typesForCategory = productTypes.filter(
    (type) => type.category_id === categoryId,
  );

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";

  const typeHint = {
    exact_match: 'A single value, e.g. "USB4" or 65.',
    set_includes: 'An array, e.g. ["USB-C", "Thunderbolt 4"].',
    set_intersects: 'An array, e.g. ["USB-C", "Thunderbolt 4"].',
    numeric_min: "A number — the minimum accepted value.",
    numeric_max: "A number — the maximum accepted value.",
    numeric_range: "Two numbers, [min, max], e.g. [45, 100].",
    boolean_required: "true or false.",
  }[ruleType];

  const expectedDefault =
    rule?.expected_value === undefined || rule?.expected_value === null
      ? ""
      : JSON.stringify(rule.expected_value, null, 2);

  return (
    <form action={formAction} className="max-w-2xl space-y-5">
      {state?.error ? (
        <p role="alert" className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p role="status" className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
          Saved.
        </p>
      ) : null}

      {isCreate ? (
        <div>
          <label htmlFor="category_id" className={labelClasses}>
            Category
          </label>
          <select
            id="category_id"
            name="category_id"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            className={inputClasses}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Category:{" "}
          <strong className="text-ink">
            {categories.find((item) => item.id === rule.category_id)?.name ??
              rule.category_id}
          </strong>
        </p>
      )}

      {isCreate ? (
        <div>
          <label htmlFor="product_type_id" className={labelClasses}>
            Product type
          </label>
          <select
            id="product_type_id"
            name="product_type_id"
            defaultValue=""
            className={inputClasses}
          >
            <option value="">All types in this category</option>
            {typesForCategory.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Product type:{" "}
          <strong className="text-ink">
            {rule.product_type_id
              ? productTypes.find((type) => type.id === rule.product_type_id)
                  ?.name ?? rule.product_type_id
              : "All types in this category"}
          </strong>
        </p>
      )}

      {isCreate ? (
        <div>
          <label htmlFor="feature_key" className={labelClasses}>
            Feature key
          </label>
          <input
            id="feature_key"
            name="feature_key"
            required
            placeholder="usb_standard"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Machine key: lowercase letters, numbers and underscores.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Feature key: <strong className="text-ink">{rule.feature_key}</strong>
        </p>
      )}

      <div>
        <label htmlFor="feature_label" className={labelClasses}>
          Feature label
        </label>
        <input
          id="feature_label"
          name="feature_label"
          required
          defaultValue={rule?.feature_label ?? ""}
          placeholder="USB standard"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="rule_type" className={labelClasses}>
          Rule type
        </label>
        <select
          id="rule_type"
          name="rule_type"
          value={ruleType}
          onChange={(event) => setRuleType(event.target.value)}
          required
          className={inputClasses}
        >
          <option value="exact_match">Exact match</option>
          <option value="set_includes">Set includes</option>
          <option value="set_intersects">Set intersects</option>
          <option value="numeric_min">Numeric minimum</option>
          <option value="numeric_max">Numeric maximum</option>
          <option value="numeric_range">Numeric range</option>
          <option value="boolean_required">Boolean required</option>
        </select>
      </div>

      <div>
        <label htmlFor="expected_value" className={labelClasses}>
          Expected value (JSON)
        </label>
        <textarea
          id="expected_value"
          name="expected_value"
          rows={3}
          required
          defaultValue={expectedDefault}
          placeholder='"USB4"'
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">{typeHint}</p>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="is_mandatory"
          defaultChecked={rule?.is_mandatory ?? false}
        />
        Mandatory — a failure forces overall Incompatible
      </label>

      <div>
        <label htmlFor="weight" className={labelClasses}>
          Weight
        </label>
        <input
          id="weight"
          name="weight"
          type="number"
          min="0"
          max="99.99"
          step="0.01"
          defaultValue={rule?.weight ?? 1}
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Used only for the optional fit score.
        </p>
      </div>

      {[
        ["pass_text", "Pass text", "Explanation shown when the feature passes."],
        ["fail_text", "Fail text", "Explanation shown when the feature fails."],
        [
          "unknown_text",
          "Unknown text",
          "Explanation shown when information is missing.",
        ],
        [
          "conditional_text",
          "Conditional text",
          "Explanation shown for a conditional result.",
        ],
      ].map(([name, label, hint]) => (
        <div key={name}>
          <label htmlFor={name} className={labelClasses}>
            {label}
          </label>
          <textarea
            id={name}
            name={name}
            rows={2}
            defaultValue={rule?.[name] ?? ""}
            placeholder={hint}
            className={inputClasses}
          />
        </div>
      ))}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
