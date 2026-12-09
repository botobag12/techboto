-- ============================================================================
-- TechBoto migration 0010 — indexes and search support
-- ============================================================================
-- Purpose:
--   Create the search and history indexes: full-text search on
--   products, trigram search on model numbers, the media licence
--   review queue, and the audit/verification history lookups.
-- Creates:
--   * GIN index on products.search_vector
--   * GIN trigram index on products.model
--   * Partial index on product_media.review_due_at
--   * Index on product_verification_history (product_id, reviewed_at)
--   * Indexes on admin_audit_log (actor_id, created_at) and
--     (table_name, record_id, created_at)
-- Depends on:
--   * 0001 (pg_trgm for the model trigram index)
--   * 0003 (products)
--   * 0004 (product_media)
--   * 0008 (product_verification_history, admin_audit_log).
-- Notes:
--   * The (category_id, status) and (brand_id, status) indexes on
--     products are in 0003 with the table definition; the
--     saved_comparison_items (product_id) index is in 0006; the
--     compatibility-rules unique indexes are in 0005. This file holds
--     the search and history indexes only.
--   * All indexes are created on empty tables at migration time, so
--     this migration is fast; CONCURRENTLY is not needed (and cannot
--     be used inside a migration transaction).
-- Source:
--   DATABASE_SCHEMA.md §2.4 (search_vector GIN, model trgm),
--   §2.8 (review-due index), §2.17 (history index), §2.19 (audit
--   indexes), §5 (0010 scope), §6 (search).
-- ============================================================================

-- Full-text search over name + model + brand name + description.
CREATE INDEX idx_products_search_vector
  ON public.products USING gin (search_vector);

-- Model-number search uses pg_trgm similarity (the % operator), so a
-- partial or mistyped model number still finds the product.
CREATE INDEX idx_products_model_trgm
  ON public.products USING gin (model gin_trgm_ops);

-- Admin licence review queue: media whose licence is due a re-check.
-- Partial index — only rows with a review date are indexed.
CREATE INDEX idx_product_media_review_due
  ON public.product_media (review_due_at)
  WHERE review_due_at IS NOT NULL;

-- Product verification history view in the admin dashboard: newest
-- first per product.
CREATE INDEX idx_product_verification_history_product
  ON public.product_verification_history (product_id, reviewed_at DESC);

-- Audit log lookups: "everything this admin did, newest first" and
-- "everything that ever happened to this record".
CREATE INDEX idx_admin_audit_log_actor
  ON public.admin_audit_log (actor_id, created_at DESC);

CREATE INDEX idx_admin_audit_log_record
  ON public.admin_audit_log (table_name, record_id, created_at DESC);
