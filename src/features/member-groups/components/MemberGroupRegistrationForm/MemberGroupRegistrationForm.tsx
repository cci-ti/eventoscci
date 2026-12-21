"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { createRegistrationTracker } from "@/features/analytics/utils/registration-tracker";
import { focusFirstInvalidField } from "@/features/registrations/utils/focus-first-invalid-field";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { FormField } from "@/components/molecules/FormField";
import { useRegistrationPricing } from "@/features/activities/components/ActivityPricingProvider/ActivityPricingProvider";
import { getActivityPrice } from "@/features/activities/utils/activity-pricing";
import { MemberAttendeeFields } from "@/features/member-groups/components/MemberAttendeeFields/MemberAttendeeFields";
import { MemberBillingFields } from "@/features/member-groups/components/MemberBillingFields/MemberBillingFields";
import { MemberGroupSummary } from "@/features/member-groups/components/MemberGroupSummary/MemberGroupSummary";
import { lookupMemberCompany, registerMemberGroup } from "@/features/member-groups/mutations/member-group.actions";
import { memberGroupInputSchema } from "@/features/member-groups/schemas/member-group.schema";
import type { MemberAttendeeInput, MemberBillingInput, MemberGroupInput, MemberGroupRegistrationFormProps, MemberPassAvailability } from "@/features/member-groups/types/member-group.types";
import { reuseSubmittedGroup } from "@/features/member-groups/utils/member-group-submission";
import { getMemberPassPricing } from "@/features/member-groups/utils/member-pass-pricing";
import { PrivacyFields } from "@/features/privacy/components/PrivacyFields";
import { PRIVACY_VERSION } from "@/features/privacy/constants/privacy.constants";
import { privacyInputSchema } from "@/features/privacy/schemas/privacy.schema";
import type { PrivacyInput } from "@/features/privacy/types/privacy.types";
import { PaymentInstructions } from "@/features/registrations/components/PaymentInstructions";

const emptyAttendee = (): MemberAttendeeInput => ({ document_type: "dni", document_number: "", first_names: "", last_names: "", email: "", phone: "", job_title: "", request_certificate: false });

export function MemberGroupRegistrationForm({ activity }: MemberGroupRegistrationFormProps) {
  const router = useRouter();
  const [tracker] = useState(() => createRegistrationTracker(activity, "group"));
  const container = useRef<HTMLDivElement>(null);
  function focusError() {
    if (container.current) focusFirstInvalidField(container.current);
  }
  const { now, pricing, refreshPricing } = useRegistrationPricing();
  const quote = getActivityPrice(pricing, "member", now);
  const submittedInput = useRef<MemberGroupInput | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [rucError, setRucError] = useState("");
  const [ruc, setRuc] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [availability, setAvailability] = useState<MemberPassAvailability | null>(null);
  const [attendees, setAttendees] = useState<MemberAttendeeInput[]>([emptyAttendee()]);
  const [billing, setBilling] = useState<MemberBillingInput>({ type: "boleta", document: "", name: "" });
  const [suggestion, setSuggestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [privacy, setPrivacy] = useState<PrivacyInput>({ privacy_accepted: false, privacy_version: PRIVACY_VERSION, marketing_accepted: false });
  const idempotencyKey = useRef<string>("");
  const { complimentaryCount, total } = getMemberPassPricing(attendees.length, quote.amount, activity.isFree, availability);

  function updateAttendee(index: number, attendee: MemberAttendeeInput) {
    setAttendees((current) => current.map((item, position) => position === index ? attendee : item));
    setMessage("");
    setFieldErrors({});
  }

  function reportRucError(error: string) {
    setRucError(error);
    focusError();
  }

  async function verifyCompany() {
    setRucError("");
    setCompanyName("");
    setAvailability(null);
    setMessage("");
    setBusy(true);
    try {
      const result = await lookupMemberCompany(ruc, activity.id);
      if (!result.legalName) reportRucError(result.message ?? "No se pudo verificar el RUC.");
      else {
        setCompanyName(result.legalName);
        setAvailability(result.availability ?? null);
        setBilling((current) => current.type === "factura" ? { ...current, document: ruc, name: result.legalName! } : current);
      }
    } catch { reportRucError("No se pudo verificar el RUC. Inténtalo nuevamente."); }
    finally { setBusy(false); }
  }

  function proceed() {
    const candidate = memberGroupInputSchema.safeParse({ ruc, attendees, expected_free_count: complimentaryCount, expected_unit_price: quote.amount, billing: total === 0 ? null : { type: "factura", document: ruc, name: companyName, address: "Pendiente" }, future_topics_suggestion: suggestion });
    if (!companyName) { reportRucError("Verifica primero el RUC de la empresa asociada."); return; }
    if (!candidate.success) {
      const issue = candidate.error.issues[0];
      setFieldErrors(Object.fromEntries(candidate.error.issues.map((item) => [item.path.join("."), item.message])));
      setMessage(issue.path[0] === "attendees" ? `Revisa los datos del asistente ${Number(issue.path[1]) + 1}. ${issue.message}` : issue.message);
      focusError();
      return;
    }
    setFieldErrors({});
    setMessage("");
    if (billing.type === "boleta" && !billing.document && attendees[0].document_type === "dni") {
      setBilling({ type: "boleta", document: attendees[0].document_number, name: `${attendees[0].first_names} ${attendees[0].last_names}` });
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    if (busy) return;
    tracker.attempt();
    const accepted = privacyInputSchema.safeParse(privacy);
    if (!accepted.success) {
      tracker.reject("validation");
      setFieldErrors(Object.fromEntries(accepted.error.issues.map((issue) => [issue.path.join("."), issue.message])));
      setMessage("Revisa la autorización de privacidad para todos los asistentes.");
      focusError();
      return;
    }
    const input = { ...accepted.data, ruc, attendees, expected_free_count: complimentaryCount, expected_unit_price: quote.amount, billing: total === 0 ? null : billing, future_topics_suggestion: suggestion };
    const parsed = memberGroupInputSchema.safeParse(input);
    if (!parsed.success) {
      tracker.reject("validation");
      setFieldErrors(Object.fromEntries(parsed.error.issues.map((item) => [item.path.join("."), item.message])));
      if (parsed.error.issues.some((item) => item.path[0] === "attendees")) setStep(1);
      focusError();
      setMessage("Revisa los datos del comprobante y de los asistentes.");
      return;
    }
    const submission = reuseSubmittedGroup(parsed.data, submittedInput.current);
    if (submission !== submittedInput.current) { idempotencyKey.current = crypto.randomUUID(); submittedInput.current = submission; }
    setBusy(true);
    setMessage("");
    try {
      const result = await registerMemberGroup(activity.id, submission, idempotencyKey.current);
      if (!result.success || !result.data) {
        tracker.reject("server");
        if (result.pricing) refreshPricing(result.pricing);
        if (result.code === "PRICE_CHANGED") { submittedInput.current = null; idempotencyKey.current = ""; }
        if (result.code === "BENEFIT_AVAILABILITY_CHANGED") {
          const current = await lookupMemberCompany(ruc, activity.id);
          if (current.availability) setAvailability(current.availability);
          idempotencyKey.current = ""; submittedInput.current = null;
        }
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
          if (Object.keys(result.fieldErrors).some((key) => key === "ruc" || key.startsWith("attendees."))) setStep(1);
        }
        focusError();
        setMessage(result.message ?? "No se pudo enviar la solicitud.");
        return;
      }
      tracker.complete("member");
      const query = new URLSearchParams({ grupo: result.data.group.request_code, acceso: result.data.access_token });
      router.push(`/eventos/${activity.slug}/inscripcion/resultado?${query.toString()}`);
    } catch { tracker.reject("network"); setMessage("No se pudo conectar. Puedes volver a intentar sin duplicar la solicitud."); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-7" ref={container} onChangeCapture={tracker.start}>
      <div className="rounded-xl bg-cci-50 p-4 text-sm text-cci-950" aria-live="polite">
        <strong>Paso {step} de 2:</strong> {step === 1 ? "Empresa y asistentes" : total === 0 ? "Revisa y confirma" : "Comprobante y resumen"}
      </div>
      {step === 1 ? <form className="space-y-7" onSubmit={(event) => { event.preventDefault(); proceed(); }}>
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-cci-950">1. Empresa asociada</h2>
          <p className="text-sm text-slate-600">Ingresa el RUC de una empresa asociada activa. La razón social aparecerá automáticamente.</p>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
            <FormField error={rucError || fieldErrors.ruc} label="RUC de la empresa" name="member-ruc" required>
              <Input id="member-ruc" inputMode="numeric" maxLength={11} value={ruc} onChange={(event) => { setRucError(""); setFieldErrors({}); setRuc(event.target.value.replace(/\D/g, "")); setCompanyName(""); setAvailability(null); }} />
            </FormField>
            <Button type="button" disabled={busy || ruc.length !== 11} onClick={verifyCompany}>Verificar RUC</Button>
          </div>
          {companyName ? <p className="rounded-xl border border-cci-200 bg-cci-50 p-4 font-semibold text-cci-950" role="status">Empresa validada: {companyName}</p> : null}
          {companyName && !activity.isFree && activity.memberFreePassesPerCompany > 0 ? <p className="rounded-xl border border-cci-200 p-4 text-sm text-cci-950" role="status">{availability?.remaining ?? 0} de {availability?.quota ?? activity.memberFreePassesPerCompany} pases gratuitos disponibles para este RUC. La disponibilidad se confirmará al enviar.</p> : null}
        </div>
        <div className="space-y-5">
          <div><h2 className="text-xl font-bold text-cci-950">2. Personas que asistirán</h2><p className="mt-1 text-sm text-slate-600">Cada persona tendrá su propia plaza, asistencia y certificado. Puedes añadir más asistentes.</p></div>
          {attendees.map((attendee, index) => <MemberAttendeeFields key={index} attendee={attendee} index={index} errors={Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => key.startsWith(`attendees.${index}.`)).map(([key, value]) => [key.split(".")[2], value]))} certificateMode={activity.certificateMode} certificatePrice={activity.certificateMemberPrice} onChange={(next) => updateAttendee(index, next)} onRemove={index ? () => { if (window.confirm(`¿Quitar al asistente ${index + 1}?`)) setAttendees((current) => current.filter((_, position) => position !== index)); } : undefined} />)}
          <Button type="button" variant="secondary" disabled={attendees.length >= 500} onClick={() => setAttendees((current) => [...current, emptyAttendee()])}>+ Agregar otra persona</Button>
          {attendees.length >= 500 ? <p className="text-sm text-slate-600">Puedes enviar otra solicitud para añadir más personas de la misma empresa.</p> : null}
        </div>
        <FormField label="¿Sobre qué temas te gustaría aprender en próximos eventos o capacitaciones? (opcional)" name="future-topics-suggestion">
          <textarea id="future-topics-suggestion" className="min-h-24 w-full rounded-xl border border-cci-200 p-3 text-sm" maxLength={500} value={suggestion} onChange={(event) => setSuggestion(event.target.value)} />
        </FormField>
        <Button type="submit" disabled={busy}>Siguiente: {total === 0 ? "revisar solicitud" : "comprobante"} →</Button>
      </form> : <>
        {total > 0 && activity.paymentNote ? <PaymentInstructions note={activity.paymentNote} /> : null}
        {total > 0 ? <MemberBillingFields billing={billing} companyName={companyName} companyRuc={ruc} errors={Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => key.startsWith("billing.")).map(([key, value]) => [key.split(".")[1], value]))} onChange={(next) => { setBilling(next); setFieldErrors({}); }} /> : null}
        <MemberGroupSummary attendees={attendees} certificateMode={activity.certificateMode} companyName={companyName} complimentaryCount={complimentaryCount} isFree={activity.isFree} isPresale={quote.isPresale} memberPrice={quote.amount} ruc={ruc} total={total} />
        <PrivacyFields context="group" errors={Object.fromEntries(Object.entries(fieldErrors).map(([key, value]) => [key, [value]]))} idPrefix="group-privacy" onChange={setPrivacy} value={privacy} />
        <div className="flex flex-wrap gap-3"><Button type="button" variant="secondary" disabled={busy} onClick={() => setStep(1)}>← Volver y editar</Button><Button type="button" disabled={busy} onClick={submit}>{busy ? "Enviando…" : total === 0 ? "Confirmar plazas" : "Enviar solicitud"}</Button></div>
      </>}
      {message ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800" role="alert" tabIndex={-1}>{message}</p> : null}
    </div>
  );
}
