import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminMediaById, licenceStatus, reviewReasons } from "@/lib/admin/media";
import {
  updateMediaAction,
  setPrimaryMediaAction,
  clearPrimaryMediaAction,
  deleteMediaAction,
} from "../actions";
import MediaLicenceForm from "@/components/admin/MediaLicenceForm";
import DeleteForm from "@/components/admin/DeleteForm";
import MediaPrimaryForm from "@/components/admin/MediaPrimaryForm";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/**
 * Edit a media row (Phase 4, slice 2).
 *
 * The licence editor, the primary-image controls (when the row
 * belongs to a product), and delete. Product, brand, category,
 * media type and storage path are immutable and shown read-only.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const media = await getAdminMediaById(getSupabaseAdminClient(), id);
    if (!media) return { title: "Media not found | TechBoto Admin" };
    return { title: `Edit ${media.alt_text} | TechBoto Admin` };
  } catch {
    return { title: "Edit media | TechBoto Admin" };
  }
}

const LICENCE_TONE = {
  licensed: "green",
  unlicensed: "red",
  unknown: "slate",
};

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminMediaEditPage({ params }) {
  const { id } = await params;
  const media = await getAdminMediaById(getSupabaseAdminClient(), id);
  if (!media) notFound();
  const reasons = reviewReasons(media);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">{media.alt_text}</h2>
        <Link
          href="/admin/media"
          className="text-sm text-brand hover:underline"
        >
          Back to media
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
            <div>
              <dt className="text-muted">Type</dt>
              <dd className="font-medium text-ink">{media.media_type}</dd>
            </div>
            <div>
              <dt className="text-muted">Licence</dt>
              <dd>
                <Badge tone={LICENCE_TONE[licenceStatus(media)] ?? "neutral"}>
                  {licenceStatus(media)}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Storage path</dt>
              <dd className="break-all font-medium text-ink">
                {media.storage_path ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Original URL</dt>
              <dd className="break-all font-medium text-ink">
                {media.original_url ? (
                  <a
                    href={media.original_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand hover:underline"
                  >
                    {media.original_url}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
          {reasons.length > 0 ? (
            <p className="mt-3 text-sm text-status-incompatible">
              Needs review: {reasons.join("; ")}.
            </p>
          ) : null}
          {media.is_primary ? (
            <p className="mt-3 text-sm text-ink">
              This is the product&apos;s primary image.
            </p>
          ) : null}
        </Card>
      </div>

      {media.product_id ? (
        <div className="mt-6">
          <MediaPrimaryForm
            productId={media.product_id}
            mediaId={media.id}
            isPrimary={media.is_primary}
            setPrimaryAction={setPrimaryMediaAction.bind(
              null,
              media.product_id,
              media.id,
            )}
            clearPrimaryAction={clearPrimaryMediaAction.bind(
              null,
              media.product_id,
            )}
          />
        </div>
      ) : null}

      <div className="mt-6">
        <MediaLicenceForm
          media={media}
          action={updateMediaAction.bind(null, id)}
        />
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Delete media</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Deleting is only possible while this is not a product&apos;s
          primary image. The registry row is removed; no file is deleted
          (no storage bucket exists yet).
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteMediaAction.bind(null, id)}
            label="Delete this media row"
            confirmLabel="Delete this media row"
          />
        </div>
      </div>
    </div>
  );
}
