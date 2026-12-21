-- TechBoto Smart Home Wave 1 deferred specs: READ-ONLY verification and
-- publish gate. Prepared 2026-12-21. Run after migration 0018 and
-- 05_specs_deferred_types.sql. This file writes nothing and publishes
-- nothing. Expected results are stated above each query.

-- Q1. Definitions per type. Expect exactly:
--   security-camera 29 definitions, 10 mandatory
--   smart-lock      22 definitions,  8 mandatory
--   smart-thermostat 21 definitions, 8 mandatory
-- (72 total. valve_thread is conditional-mandatory for TRV heads, see Q3.)
SELECT pt.slug AS product_type,
       count(*) AS definitions,
       count(*) FILTER (WHERE d.is_mandatory_compatibility) AS mandatory_definitions
FROM public.specification_definitions d
JOIN public.product_types pt ON pt.id = d.product_type_id
JOIN public.categories c ON c.id = pt.category_id
WHERE c.slug = 'smart-home'
  AND pt.slug IN ('smart-lock', 'smart-thermostat', 'security-camera')
GROUP BY pt.slug
ORDER BY pt.slug;

-- Q2. Spec rows per deferred product. Expect spec_rows to equal
-- expected_rows for all 17 (310 total), source_linked_rows = spec_rows,
-- and verified_rows = 0 until Rahat verifies values after review.
WITH expected(slug, expected_rows) AS (VALUES
  ('yale-linus-smart-lock-l2', 16), ('yale-assure-lock-2', 13),
  ('nuki-smart-lock-ultra', 15), ('nuki-smart-lock-pro', 14),
  ('switchbot-lock-pro', 17),
  ('ecobee-smart-thermostat-premium', 14),
  ('ecobee-smart-thermostat-enhanced', 13),
  ('tado-smart-thermostat-x-2nd-gen', 13),
  ('tado-smart-radiator-thermostat-x', 15),
  ('netatmo-wireless-thermostat-original', 13),
  ('netatmo-smart-outdoor-camera-with-siren', 21),
  ('arlo-pro-security-camera-2k-6th-gen', 23),
  ('arlo-essential-security-camera-2k-3rd-gen', 23),
  ('eufy-solocam-s340', 26), ('eufy-floodlight-cam-e340', 24),
  ('reolink-trackmix-battery', 25), ('reolink-argus-pt-ultra', 25)
)
SELECT e.slug, e.expected_rows,
       count(ps.id) AS spec_rows,
       count(ps.source_id) AS source_linked_rows,
       count(*) FILTER (WHERE ps.is_verified) AS verified_rows,
       p.status, p.verification_status
FROM expected e
LEFT JOIN public.products p ON p.slug = e.slug
LEFT JOIN public.product_specifications ps ON ps.product_id = p.id
GROUP BY e.slug, e.expected_rows, p.status, p.verification_status
ORDER BY e.slug;

-- Q3. Missing mandatory compatibility values. Expect 0 rows after 05.
-- Any row here means that product's compatibility is Unknown for that
-- field: it must not be recommended or published as comparison-ready.
-- valve_thread is required only for radiator-thermostat (TRV head) form.
WITH deferred(slug) AS (VALUES
  ('yale-linus-smart-lock-l2'),('yale-assure-lock-2'),('nuki-smart-lock-ultra'),
  ('nuki-smart-lock-pro'),('switchbot-lock-pro'),
  ('ecobee-smart-thermostat-premium'),('ecobee-smart-thermostat-enhanced'),
  ('tado-smart-thermostat-x-2nd-gen'),('tado-smart-radiator-thermostat-x'),
  ('netatmo-wireless-thermostat-original'),
  ('netatmo-smart-outdoor-camera-with-siren'),
  ('arlo-pro-security-camera-2k-6th-gen'),
  ('arlo-essential-security-camera-2k-3rd-gen'),('eufy-solocam-s340'),
  ('eufy-floodlight-cam-e340'),('reolink-trackmix-battery'),
  ('reolink-argus-pt-ultra')
)
SELECT p.slug, pt.slug AS product_type, d.key AS missing_mandatory_key
FROM deferred w
JOIN public.products p ON p.slug = w.slug
JOIN public.product_types pt ON pt.id = p.product_type_id
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id
 AND (d.is_mandatory_compatibility
      OR (d.key = 'valve_thread' AND EXISTS (
            SELECT 1 FROM public.product_specifications f
            JOIN public.specification_definitions fd
              ON fd.id = f.spec_definition_id AND fd.key = 'thermostat_form_factor'
            WHERE f.product_id = p.id
              AND f.value_text = 'Radiator thermostat (TRV head)')))
LEFT JOIN public.product_specifications ps
  ON ps.product_id = p.id AND ps.spec_definition_id = d.id
WHERE ps.id IS NULL OR ps.source_id IS NULL
ORDER BY p.slug, d.display_order;

-- Q4. Publish gate, one row per deferred product.
--   comparison_ready: every mandatory value present and source-linked.
--   publish_ready: comparison_ready AND product verification_status =
--     'verified' AND every spec row is_verified with a source AND a
--     primary image exists with commercial_use_allowed = true and licence
--     evidence recorded.
-- Expect after 05: comparison_ready = true for all 17, publish_ready =
-- false for all 17 (draft, unverified specs, no licensed primary image).
-- Publish only rows where publish_ready is true, after Rahat's review,
-- staggered. A false gate is a stop, not a prompt to fill values by guess.
WITH deferred(slug) AS (VALUES
  ('yale-linus-smart-lock-l2'),('yale-assure-lock-2'),('nuki-smart-lock-ultra'),
  ('nuki-smart-lock-pro'),('switchbot-lock-pro'),
  ('ecobee-smart-thermostat-premium'),('ecobee-smart-thermostat-enhanced'),
  ('tado-smart-thermostat-x-2nd-gen'),('tado-smart-radiator-thermostat-x'),
  ('netatmo-wireless-thermostat-original'),
  ('netatmo-smart-outdoor-camera-with-siren'),
  ('arlo-pro-security-camera-2k-6th-gen'),
  ('arlo-essential-security-camera-2k-3rd-gen'),('eufy-solocam-s340'),
  ('eufy-floodlight-cam-e340'),('reolink-trackmix-battery'),
  ('reolink-argus-pt-ultra')
),
gate AS (
  SELECT p.id, p.slug, pt.slug AS product_type, p.status,
         p.verification_status, p.primary_media_id,
         (SELECT count(*) FROM public.specification_definitions d
           WHERE d.product_type_id = p.product_type_id
             AND (d.is_mandatory_compatibility
                  OR (d.key = 'valve_thread' AND EXISTS (
                        SELECT 1 FROM public.product_specifications f
                        JOIN public.specification_definitions fd
                          ON fd.id = f.spec_definition_id
                         AND fd.key = 'thermostat_form_factor'
                        WHERE f.product_id = p.id
                          AND f.value_text = 'Radiator thermostat (TRV head)')))
             AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps
                              WHERE ps.product_id = p.id
                                AND ps.spec_definition_id = d.id
                                AND ps.source_id IS NOT NULL)
         ) AS missing_mandatory,
         (SELECT count(*) FROM public.product_specifications ps
           WHERE ps.product_id = p.id AND NOT ps.is_verified
         ) AS unverified_specs,
         (SELECT count(*) FROM public.product_specifications ps
           WHERE ps.product_id = p.id AND ps.source_id IS NULL
         ) AS specs_without_source,
         EXISTS (SELECT 1 FROM public.product_media m
                  WHERE m.id = p.primary_media_id
                    AND m.commercial_use_allowed IS TRUE
                    AND (m.licence_evidence_url IS NOT NULL
                         OR m.permission_reference IS NOT NULL)
         ) AS licensed_primary_image
  FROM deferred w
  JOIN public.products p ON p.slug = w.slug
  JOIN public.product_types pt ON pt.id = p.product_type_id
)
SELECT slug, product_type, status, verification_status,
       missing_mandatory, unverified_specs, specs_without_source,
       licensed_primary_image,
       (missing_mandatory = 0) AS comparison_ready,
       (missing_mandatory = 0
        AND verification_status = 'verified'
        AND unverified_specs = 0
        AND specs_without_source = 0
        AND licensed_primary_image) AS publish_ready
FROM gate
ORDER BY product_type, slug;

-- Q5. Forbidden inconsistent/unverified values. Expect 0 rows.
-- These figures disagree across official pages or were never stated, so
-- seeding any of them would be inventing certainty.
SELECT p.slug, d.key, ps.value_text, ps.value_number, ps.value_boolean
FROM public.products p
JOIN public.product_specifications ps ON ps.product_id = p.id
JOIN public.specification_definitions d ON d.id = ps.spec_definition_id
WHERE (p.slug IN ('eufy-solocam-s340', 'eufy-floodlight-cam-e340')
       AND d.key IN ('pan_range_degrees', 'tilt_range_degrees'))
   OR (p.slug IN ('reolink-trackmix-battery', 'reolink-argus-pt-ultra')
       AND d.key IN ('ip_rating', 'max_local_storage_gb'))
   OR (p.slug IN ('ecobee-smart-thermostat-premium',
                  'ecobee-smart-thermostat-enhanced',
                  'arlo-pro-security-camera-2k-6th-gen',
                  'arlo-essential-security-camera-2k-3rd-gen',
                  'eufy-solocam-s340', 'eufy-floodlight-cam-e340',
                  'reolink-trackmix-battery', 'reolink-argus-pt-ultra',
                  'netatmo-smart-outdoor-camera-with-siren')
       AND d.key = 'matter_support')
ORDER BY p.slug, d.key;

-- Q6. Source coverage. Expect at least 1 source row per deferred product
-- (02_sources primary, plus the additional official sources in 05), and
-- no spec row without a source.
SELECT p.slug, count(DISTINCT s.id) AS source_rows,
       count(DISTINCT ps.id) FILTER (WHERE ps.source_id IS NULL)
         AS specs_without_source
FROM public.products p
LEFT JOIN public.product_sources s ON s.product_id = p.id
LEFT JOIN public.product_specifications ps ON ps.product_id = p.id
WHERE p.slug IN (
  'yale-linus-smart-lock-l2','yale-assure-lock-2','nuki-smart-lock-ultra',
  'nuki-smart-lock-pro','switchbot-lock-pro',
  'ecobee-smart-thermostat-premium','ecobee-smart-thermostat-enhanced',
  'tado-smart-thermostat-x-2nd-gen','tado-smart-radiator-thermostat-x',
  'netatmo-wireless-thermostat-original',
  'netatmo-smart-outdoor-camera-with-siren',
  'arlo-pro-security-camera-2k-6th-gen',
  'arlo-essential-security-camera-2k-3rd-gen','eufy-solocam-s340',
  'eufy-floodlight-cam-e340','reolink-trackmix-battery',
  'reolink-argus-pt-ultra')
GROUP BY p.slug
ORDER BY p.slug;
