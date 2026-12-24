"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Modal from "@/components/ui/Modal";
import ProductThumb from "@/components/products/ProductThumb";
import DeviceSpecFields from "@/components/compatibility/DeviceSpecFields";
import CompatibilityResult from "@/components/compatibility/CompatibilityResult";
import {
  profileSpecsToDeviceSpecs,
  profileSummary,
  profilesForCategory,
} from "@/lib/compatibility/device-profiles";
import { buildCompatibilityHref } from "@/lib/compatibility/share";
import { missingSiteCompatibilityAnswers } from "@/lib/compatibility/site-workflow";
import { SITE } from "@/lib/site-config";

/**
 * CompatibilityModal — check this product against your device
 * without leaving the product page.
 *
 * 1. Pick your device: a saved device profile (laptops the owner
 *    has verified — see supabase/seed/device-profiles.sql) or
 *    enter the details manually. Manual entry covers any device,
 *    including a phone: the questions ask about ports, power and
 *    operating system, not about a saved laptop.
 * 2. Answer the workflow questions for this product's category
 *    (pre-filled from the profile when one was picked — change any
 *    value to match your setup). The questions are the same ones
 *    the full checker asks; nothing is duplicated.
 * 3. Run the check through POST /api/compatibility/check — the
 *    same route and the same deterministic engine as the full
 *    checker — and read the result on an attractive verdict
 *    screen, with actions to check another device, open the full
 *    check, or copy a share link.
 *
 * The full checker at /compatibility stays the canonical check:
 * this modal is a shortcut, not a replacement. When there are no
 * saved devices yet, or the product's category has no workflow,
 * the modal says so plainly instead of pretending to check.
 *
 * Two modes. Uncontrolled (the product page): the modal renders
 * its own "Check compatibility" trigger button and manages its
 * own open state. Controlled (the /compatibility picker): the
 * parent passes `open` and `onClose` and the modal renders no
 * trigger button — the picker opens it for the product that was
 * clicked. In both modes closing resets the modal, so opening it
 * again starts from the device question with no stale result.
 * @param {object} props
 * @param {{ slug: string, name: string, image: { src: string, alt: string } | null }} props.product
 * @param {string|null} props.categoryId The product's category id
 *   (a UUID, not the slug — profiles carry category_id, so the
 *   picker matches on the id).
 * @param {import("@/lib/compatibility/workflows").CategoryWorkflow|null} props.workflow
 * @param {Array<import("@/lib/compatibility/device-profiles").DeviceProfile>} [props.deviceProfiles]
 * @param {boolean} [props.rulesExist] Whether any active rules
 *   exist. When false, checks come back Unknown — the modal says
 *   so up front rather than hiding it.
 * @param {Record<string, unknown>} [props.deviceSpecs] Controlled
 *   answers shared with the inline checker.
 * @param {(next: Record<string, unknown>) => void} [props.onDeviceSpecsChange]
 *   Called when controlled answers change.
 * @param {boolean} [props.open] Controlled mode: whether the modal
 *   is open. When omitted the modal is uncontrolled and renders
 *   its own trigger button.
 * @param {() => void} [props.onClose] Controlled mode: called when
 *   the modal closes (Escape, overlay click). Ignored when
 *   uncontrolled.
 * @returns {import("react").ReactElement}
 */
export default function CompatibilityModal({
  product,
  categoryId,
  workflow,
  deviceProfiles = [],
  rulesExist = true,
  deviceSpecs: controlledDeviceSpecs,
  onDeviceSpecsChange,
  open: controlledOpen,
  onClose,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [step, setStep] = useState("device");
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  const [internalDeviceSpecs, setInternalDeviceSpecs] = useState({});
  const deviceSpecs = controlledDeviceSpecs ?? internalDeviceSpecs;
  const setDeviceSpecs = useCallback((next) => {
    const value = typeof next === "function" ? next(deviceSpecs) : next;
    if (onDeviceSpecsChange) onDeviceSpecsChange(value);
    else setInternalDeviceSpecs(value);
  }, [deviceSpecs, onDeviceSpecsChange]);
  const deviceSpecsRef = useRef(deviceSpecs);
  useEffect(() => {
    deviceSpecsRef.current = deviceSpecs;
  }, [deviceSpecs]);
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // Controlled when the parent passes `open`; otherwise the modal
  // owns its open state and renders its own trigger button.
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const matchingProfiles = useMemo(
    () => profilesForCategory(deviceProfiles, categoryId),
    [deviceProfiles, categoryId],
  );
  const selectedProfile = useMemo(
    () =>
      matchingProfiles.find((item) => item.id === selectedProfileId) ?? null,
    [matchingProfiles, selectedProfileId],
  );

  /**
   * Close the modal without erasing answers, so opening it again
   * continues the same check with no stale result. Stable across
   * renders on purpose: the dialog's effect depends on this
   * callback, and a fresh identity every render would yank focus
   * out of the dialog's inputs on every keystroke.
   * In controlled mode the parent is told, so it can close its
   * side too; in uncontrolled mode there is no parent to tell.
   * @returns {void}
   */
  const close = useCallback(() => {
    setInternalOpen(false);
    // Preserve the selected product's answers. Closing the modal
    // must not erase work the user just entered; the inline
    // checker shares the same answers in controlled mode.
    setStep(Object.keys(deviceSpecsRef.current).length > 0 ? "answers" : "device");
    setResult(null);
    setChecking(false);
    setError(null);
    setCopied(false);
    if (onClose) onClose();
  }, [onClose]);

  /**
   * When the result lands, move focus to it so the verdict is in
   * view inside the dialog without the user scrolling for it.
   * @returns {void}
   */
  const resultRef = useRef(null);
  useEffect(() => {
    if (step !== "result" || !resultRef.current) return;
    const resultElement = resultRef.current;
    const scroller = resultElement.closest('[data-modal-scroll="true"]');
    // Open the verdict at the dialog top: heading and status badge
    // first, never scrolled past them to the summary/table.
    if (scroller) scroller.scrollTop = 0;
    resultElement.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() => {
      if (scroller) scroller.scrollTop = 0;
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  /**
   * Use a saved device: fill the answers from its specs, then
   * let the user adjust them before running the check.
   * @param {import("@/lib/compatibility/device-profiles").DeviceProfile} profile
   * @returns {void}
   */
  function chooseProfile(profile) {
    setSelectedProfileId(profile.id);
    setDeviceSpecs(profileSpecsToDeviceSpecs(profile, workflow));
    setError(null);
    setStep("answers");
  }

  /**
   * Enter the device details by hand — any device, including a
   * phone, since the questions ask about ports, power and
   * operating system.
   * @returns {void}
   */
  function chooseManual() {
    setSelectedProfileId(null);
    setError(null);
    setStep("answers");
  }

  /**
   * Set one device answer; an empty value removes the answer so
   * the feature reports Unknown rather than a guess.
   * @param {string} key
   * @param {unknown} value
   * @returns {void}
   */
  function setFieldValue(key, value) {
    setResult(null);
    setError(null);
    setDeviceSpecs((current) => {
      const next = { ...current };
      if (value === undefined || value === null || value === "") {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
  }

  /**
   * Run the check through the same API route as the full checker.
   * @returns {Promise<void>}
   */
  async function runCheck() {
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/compatibility/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          deviceSpecs,
        }),
      });
      const payload = await response.json();
      if (!payload.ok) {
        setError(payload.error ?? "The check could not be run.");
        setResult(null);
        return;
      }
      setResult(payload.result);
      setStep("result");
    } catch {
      setError("The check could not be run. Please try again.");
      setResult(null);
    } finally {
      setChecking(false);
    }
  }

  /**
   * Copy the share link for the current product and answers.
   * @returns {Promise<void>}
   */
  async function copyShareLink() {
    const url = `${window.location.origin}${buildCompatibilityHref(
      product.slug,
      deviceSpecs,
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const missingAnswers = workflow
    ? missingSiteCompatibilityAnswers(workflow, deviceSpecs)
    : [];
  const shareHref = buildCompatibilityHref(product.slug, deviceSpecs);
  const steps = ["Your device", "Your answers", "Result"];
  const stepIndex = step === "device" ? 0 : step === "answers" ? 1 : 2;

  return (
    <>
      {!isControlled ? (
        <button type="button" onClick={() => setInternalOpen(true)} className="btn-primary">
          Check compatibility
        </button>
      ) : null}
      <Modal
        open={open}
        onClose={close}
        title={`Check compatibility — ${product.name}`}
        size="lg"
      >
        <p className="flex items-center gap-3 text-sm text-muted">
          <ProductThumb image={product.image} name={product.name} />
          <span>
            Will <strong className="text-ink">{product.name}</strong> work
            with your {SITE.key === "nas-storage" ? "drives, network and setup" : "device"}?
          </span>
        </p>

        {!rulesExist ? (
          <div className="mt-4 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
            Compatibility rules have not been published yet, so checks come
            back Unknown for now. You can still run the check — once the
            rules are loaded, the same answers give a real verdict.
          </div>
        ) : null}

        <ol className="mt-4 flex flex-wrap gap-2 text-xs font-medium" aria-label="Check progress">
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={index === stepIndex ? "step" : undefined}
              className={`rounded-full border px-2.5 py-1 ${
                index === stepIndex
                  ? "border-brand bg-brand text-white"
                  : index < stepIndex
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-white text-muted"
              }`}
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>

        {!workflow ? (
          <div className="mt-4 rounded-lg border border-line bg-surface px-4 py-4">
            <p className="font-semibold text-ink">
              No compatibility rules for this product type yet
            </p>
            <p className="mt-1 text-sm text-muted">
              There is no compatibility check for this kind of product yet —
              the rules cover {SITE.name.toLowerCase()} products with
              published rules. You can still open the full checker to see
              what is covered.
            </p>
            <p className="mt-3">
              <Link href="/compatibility" className="text-sm font-medium text-brand hover:underline">
                Open the compatibility checker →
              </Link>
            </p>
          </div>
        ) : step === "device" ? (
          <div className="mt-4">
            <h3 className="text-base font-semibold text-ink">
              Tell us about your {SITE.key === "nas-storage" ? "storage setup" : "home"}
            </h3>
            {matchingProfiles.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {matchingProfiles.map((profile) => (
                  <li key={profile.id}>
                    <button
                      type="button"
                      onClick={() => chooseProfile(profile)}
                      className="w-full rounded-lg border border-line bg-white p-3 text-left shadow-sm transition-colors hover:border-brand"
                    >
                      <span className="block font-semibold text-ink">
                        {profile.name}
                      </span>
                      {profileSummary(profile) ? (
                        <span className="mt-0.5 block text-sm text-muted">
                          {profileSummary(profile)}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">
                No saved {SITE.key === "nas-storage" ? "storage setups" : "home setups"} for this product type yet — answer
                the questions manually below.
              </p>
            )}
            <button
              type="button"
              onClick={chooseManual}
              className="mt-3 w-full rounded-lg border border-dashed border-line bg-surface p-3 text-left shadow-sm transition-colors hover:border-brand"
            >
              <span className="block font-semibold text-ink">
                {Object.keys(deviceSpecs).length > 0 ? "Continue with my answers" : SITE.key === "nas-storage" ? "Enter my storage details manually" : "Enter my home details manually"}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {SITE.key === "nas-storage" ? "Questions about your drives, RAID, network, media and backup plan — only what this product type needs." : "Questions about your ecosystem, hub, wiring and home setup — only what this product type needs."} Your answers are kept if you close this pop-up.
              </span>
            </button>
          </div>
        ) : step === "answers" ? (
          <div className="mt-4">
            <h3 className="text-base font-semibold text-ink">
              Tell us about your {SITE.key === "nas-storage" ? "storage setup" : "home"}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {selectedProfile
                ? `Answers filled in from ${selectedProfile.name} — change any value to match your setup.`
                : "Questions marked * complete the check — anything left blank comes back as Unknown, never guessed."}
            </p>
            <div className="mt-4">
              <DeviceSpecFields
                workflow={workflow}
                deviceSpecs={deviceSpecs}
                onChange={setFieldValue}
                idPrefix="modal-field-"
              />
            </div>
            {missingAnswers.length > 0 ? (
              <p className="mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted" role="status">
                Answer the starred questions to run a real check: {missingAnswers.map((field) => field.label).join(", ")}.
              </p>
            ) : (
              <p className="mt-4 rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted" role="status">
                Ready — every starred answer below will be used in the result.
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={runCheck}
                disabled={checking || missingAnswers.length > 0}
                className="rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {checking ? "Checking…" : "Check compatibility"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("device");
                  setError(null);
                }}
                className="rounded-md border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink"
              >
                Back to setup choices
              </button>
            </div>
            {error ? (
              <p role="alert" className="mt-3 text-sm text-status-incompatible">
                {error}
              </p>
            ) : null}
          </div>
        ) : result ? (
          <div
            className="mt-4"
            aria-live="polite"
            ref={resultRef}
            tabIndex={-1}
          >
            <h3 className="text-base font-semibold text-ink">
              Result for {product.name}
            </h3>
            <div className="mt-3">
              <CompatibilityResult
                result={result}
                productName={product.name}
                productImage={product.image}
              >
                <button
                  type="button"
                  onClick={() => {
                    setStep("answers");
                    setResult(null);
                    setError(null);
                  }}
                  className="font-medium text-brand hover:underline"
                >
                  Change answers
                </button>
                <span aria-hidden="true">·</span>
                <Link href={shareHref} className="font-medium text-brand hover:underline">
                  View the full check
                </Link>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="font-medium text-brand hover:underline"
                >
                  {copied ? "Link copied" : "Copy share link"}
                </button>
              </CompatibilityResult>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
