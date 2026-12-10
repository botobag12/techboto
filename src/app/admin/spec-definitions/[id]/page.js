import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminSpecDefinitionById } from "@/lib/admin/specs";
import { getAdminReferenceData } from "@/lib/admin/products";
import {
  updateSpecDefinitionAction,
  deleteSpecDefinitionAction,
} from "../actions";
import SpecDefinitionForm from "@/components/admin/SpecDefinitionForm";
import DeleteForm from "@/components/admin/DeleteForm";
import Card from "@/components/ui/Card";

/**
 * Edit a specification definition (Phase 4, slice 2).
 *
 * Key, product type and data type are immutable and shown
 * read-only. Allowed values and the list element type may only
 * change while the definition is unused — the server refuses
 * otherwise, and the usage count is shown here so the refusal is
 * never a surprise. Deleting is refused while stored values exist.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const loaded = await getAdminSpecDefinitionById(
      getSupabaseAdminClient(),
      id,
    );
    if (!loaded) return { title: "Definition not found | TechBoto Admin" };
    return {
      title: `Edit ${loaded.definition.key} | TechBoto Admin`,
    };
  } catch {
    return { title: "Edit definition | TechBoto Admin" };
  }
}

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminSpecDefinitionEditPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();
  const loaded = await getAdminSpecDefinitionById(client, id);
  if (!loaded) notFound();
  const { definition, usageCount } = loaded;
  const reference = await getAdminReferenceData(client);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">
          Edit {definition.key}
        </h2>
        <Link
          href="/admin/spec-definitions"
          className="text-sm text-brand hover:underline"
        >
          Back to definitions
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <p className="text-sm text-muted">
            Used by{" "}
            <strong className="text-ink">{usageCount}</strong> stored
            specification value{usageCount === 1 ? "" : "s"}.
            {usageCount > 0
              ? " Allowed values and the list element type cannot change while values exist, and the definition cannot be deleted."
              : " Nothing references this definition yet."}
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <SpecDefinitionForm
          definition={definition}
          productTypes={reference.productTypes}
          usageCount={usageCount}
          action={updateSpecDefinitionAction.bind(null, id)}
          submitLabel="Save definition"
        />
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Delete definition</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Deleting is only possible while no stored specification values
          reference this definition.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteSpecDefinitionAction.bind(null, id)}
            label="Delete definition"
            confirmLabel="Delete this definition"
          />
        </div>
      </div>
    </div>
  );
}
