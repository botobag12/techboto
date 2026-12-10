import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getAdminRuleById,
  getRuleHistory,
} from "@/lib/admin/rules";
import { getAdminReferenceData } from "@/lib/admin/products";
import {
  updateRuleDraftAction,
  newRuleVersionAction,
  activateRuleAction,
  retireRuleAction,
  deleteRuleDraftAction,
} from "../actions";
import RuleForm from "@/components/admin/RuleForm";
import RuleActions from "@/components/admin/RuleActions";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";

/**
 * Rule version detail (Phase 4, slice 2).
 *
 * The full rule text, its version history for the same
 * (category, product type, feature key), the edit form when this
 * version is a draft, and the lifecycle actions: new version,
 * activate, retire, delete. Active versions are immutable — the
 * edit form is not rendered for them, and the server refuses
 * edits before the database trigger would.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const rule = await getAdminRuleById(getSupabaseAdminClient(), id);
    if (!rule) return { title: "Rule not found | TechBoto Admin" };
    return {
      title: `${rule.feature_label} v${rule.version} | TechBoto Admin`,
    };
  } catch {
    return { title: "Rule | TechBoto Admin" };
  }
}

const STATUS_TONE = {
  draft: "neutral",
  active: "green",
  superseded: "slate",
  retired: "neutral",
};

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminRuleDetailPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();
  const rule = await getAdminRuleById(client, id);
  if (!rule) notFound();
  const history = await getRuleHistory(client, {
    categoryId: rule.category_id,
    productTypeId: rule.product_type_id ?? null,
    featureKey: rule.feature_key,
  });
  const reference = await getAdminReferenceData(client);
  const categoryName =
    reference.categories.find((item) => item.id === rule.category_id)?.name ??
    rule.category_id;
  const typeName = rule.product_type_id
    ? reference.productTypes.find((item) => item.id === rule.product_type_id)
        ?.name ?? rule.product_type_id
    : "All types in this category";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">
          {rule.feature_label} · v{rule.version}
        </h2>
        <Link
          href="/admin/rules"
          className="text-sm text-brand hover:underline"
        >
          Back to rules
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
            <div>
              <dt className="text-muted">Status</dt>
              <dd>
                <Badge tone={STATUS_TONE[rule.status] ?? "neutral"}>
                  {rule.status}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Category</dt>
              <dd className="font-medium text-ink">{categoryName}</dd>
            </div>
            <div>
              <dt className="text-muted">Product type</dt>
              <dd className="font-medium text-ink">{typeName}</dd>
            </div>
            <div>
              <dt className="text-muted">Feature key</dt>
              <dd className="font-medium text-ink">{rule.feature_key}</dd>
            </div>
            <div>
              <dt className="text-muted">Rule type</dt>
              <dd className="font-medium text-ink">{rule.rule_type}</dd>
            </div>
            <div>
              <dt className="text-muted">Expected value</dt>
              <dd className="break-all font-medium text-ink">
                {JSON.stringify(rule.expected_value)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Mandatory</dt>
              <dd className="font-medium text-ink">
                {rule.is_mandatory ? "Yes" : "No"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Weight</dt>
              <dd className="font-medium text-ink">{rule.weight}</dd>
            </div>
            <div>
              <dt className="text-muted">Valid from</dt>
              <dd className="font-medium text-ink">
                {rule.valid_from
                  ? new Date(rule.valid_from).toISOString().slice(0, 10)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Valid to</dt>
              <dd className="font-medium text-ink">
                {rule.valid_to
                  ? new Date(rule.valid_to).toISOString().slice(0, 10)
                  : "—"}
              </dd>
            </div>
          </dl>
          {rule.pass_text || rule.fail_text || rule.unknown_text || rule.conditional_text ? (
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              {[
                ["Pass", rule.pass_text],
                ["Fail", rule.fail_text],
                ["Unknown", rule.unknown_text],
                ["Conditional", rule.conditional_text],
              ].map(([label, text]) =>
                text ? (
                  <div key={label}>
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-ink">{text}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          ) : null}
        </Card>
      </div>

      <div className="mt-6">
        <RuleActions
          rule={rule}
          newVersionAction={newRuleVersionAction.bind(null, id)}
          activateAction={activateRuleAction.bind(null, id)}
          retireAction={retireRuleAction.bind(null, id)}
          deleteAction={deleteRuleDraftAction.bind(null, id)}
        />
      </div>

      {rule.status === "draft" ? (
        <div className="mt-10 border-t border-line pt-6">
          <h3 className="text-base font-semibold text-ink">Edit draft</h3>
          <div className="mt-4">
            <RuleForm
              rule={rule}
              categories={reference.categories}
              productTypes={reference.productTypes}
              action={updateRuleDraftAction.bind(null, id)}
              submitLabel="Save draft"
            />
          </div>
        </div>
      ) : (
        <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
          Version {rule.version} is {rule.status} and immutable. To change
          it, create a new version above.
        </p>
      )}

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Version history</h3>
        {history.length <= 1 ? (
          <p className="mt-2 text-sm text-muted">
            This is the only version of this rule.
          </p>
        ) : (
          <div className="mt-4">
            <Table
              caption="Rule version history"
              headers={["Version", "Status", "Valid from", "Valid to", ""]}
              rows={history.map((version) => [
                `v${version.version}`,
                <Badge
                  key="status"
                  tone={STATUS_TONE[version.status] ?? "neutral"}
                >
                  {version.status}
                </Badge>,
                version.valid_from
                  ? new Date(version.valid_from).toISOString().slice(0, 10)
                  : "—",
                version.valid_to
                  ? new Date(version.valid_to).toISOString().slice(0, 10)
                  : "—",
                version.id === id ? (
                  "This version"
                ) : (
                  <Link
                    key="view"
                    href={`/admin/rules/${version.id}`}
                    className="text-sm text-brand hover:underline"
                  >
                    View
                  </Link>
                ),
              ])}
            />
          </div>
        )}
      </div>
    </div>
  );
}
