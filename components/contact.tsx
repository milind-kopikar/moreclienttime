"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowRight, CheckCircle2, Phone, X } from "lucide-react";
import {
  type Placement,
  type RequestData,
  validateContact,
} from "@/lib/contact";

type State = {
  open: (source: Placement) => void;
  submit: (event: FormEvent<HTMLFormElement>, source: Placement) => void;
  email: string;
  phone: string;
  edit: (key: "email" | "phone", value: string) => void;
  errors: { email?: string; phone?: string; form?: string };
  pending: boolean;
  success: boolean;
  mode: "live" | "capture" | "unavailable";
};
const Context = createContext<State | null>(null);
const failure = "We couldn’t confirm your request. Please try again.";
export function ContactProvider({
  children,
  mode,
}: {
  children: ReactNode;
  mode: State["mode"];
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [placement, setPlacement] = useState<Placement>("header");
  const [fields, setFields] = useState({ email: "", phone: "" });
  const [errors, setErrors] = useState<State["errors"]>({});
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const request = useRef<RequestData | null>(null);
  const inFlight = useRef(false);
  function open(source: Placement) {
    setPlacement(source);
    const dialog = modal.current!;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
  }
  function edit(key: "email" | "phone", value: string) {
    setFields((saved) => ({ ...saved, [key]: value }));
    setErrors((saved) => ({ ...saved, [key]: undefined, form: undefined }));
    request.current = null;
  }
  async function submit(event: FormEvent<HTMLFormElement>, source: Placement) {
    event.preventDefault();
    if (inFlight.current || success || mode === "unavailable") return;
    const result = validateContact(fields.email, fields.phone);
    setErrors(result.errors);
    if (result.errors.email || result.errors.phone) {
      event.currentTarget
        .querySelector<HTMLInputElement>(
          result.errors.email ? "[name=email]" : "[name=phone]",
        )
        ?.focus();
      return;
    }
    inFlight.current = true;
    setPending(true);
    try {
      request.current ??= {
        email: result.email,
        phone: result.phone,
        id: crypto.randomUUID(),
        placement: source,
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request.current),
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok && (await res.json()).saved === true) {
        setSuccess(true);
        setFields({ email: "", phone: "" });
        request.current = null;
      } else {
        setErrors({
          form:
            res.status === 429
              ? "Too many requests. Please try again later."
              : res.status === 503
                ? "Callback requests are temporarily unavailable. Please try again later."
                : failure,
        });
      }
    } catch {
      setErrors({ form: failure });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return (
    <Context.Provider
      value={{ open, submit, edit, ...fields, pending, success, errors, mode }}
    >
      {children}
      <dialog
        ref={modal}
        className="call-dialog"
        aria-label="Request a call with Milind"
        onClick={(event) => {
          if (event.target === modal.current) modal.current.close();
        }}
      >
        <div className="dialog-content">
          <button
            className="close"
            aria-label="Close form"
            onClick={() => modal.current?.close()}
          >
            <X size={22} />
          </button>
          <p className="eyebrow">Let’s talk</p>
          <h2>Request a call with Milind</h2>
          <ContactForm placement={placement} />
        </div>
      </dialog>
    </Context.Provider>
  );
}

export function Call({
  source,
  children,
  className = "btn",
}: {
  source: Placement;
  children?: ReactNode;
  className?: string;
}) {
  const { open } = useContext(Context)!;
  return (
    <button
      className={className}
      onClick={() => open(source)}
      aria-haspopup="dialog"
    >
      {children ?? (
        <>
          <Phone size={17} />
          Request a call
        </>
      )}
    </button>
  );
}

export function ContactForm({ placement }: { placement: Placement }) {
  const s = useContext(Context)!;
  const id = useId();
  const status = useRef<HTMLDivElement>(null);
  const submitted = useRef(false);
  useEffect(() => {
    if (s.success && submitted.current && status.current?.checkVisibility())
      status.current.focus({ preventScroll: true });
  }, [s.success]);
  if (s.mode === "unavailable")
    return (
      <p>
        Callback requests are temporarily unavailable. Please try again later.
      </p>
    );
  if (s.success)
    return (
      <div ref={status} tabIndex={-1} role="status" className="confirmation">
        <CheckCircle2 size={29} />
        <p>
          {s.mode === "capture"
            ? "Test request saved. No email was sent."
            : "Thank you. I’ve received your request and will contact you personally. — Milind"}
        </p>
      </div>
    );
  return (
    <form
      className="contact-form"
      noValidate
      onSubmit={(event) => {
        submitted.current = true;
        s.submit(event, placement);
      }}
    >
      {placement !== "assessment" && (
        <p>
          Leave your email and phone number. I’ll contact you personally to
          discuss your firm’s priorities.
        </p>
      )}
      <div className="fields">
        {(["email", "phone"] as const).map((key) => (
          <label key={key} htmlFor={id + key}>
            {key === "email" ? "Email address" : "Phone number"}
            <input
              id={id + key}
              type={key === "email" ? "email" : "tel"}
              name={key}
              autoComplete={key === "email" ? "email" : "tel"}
              placeholder={key === "email" ? "you@firm.com" : "(555) 123-4567"}
              required
              maxLength={key === "email" ? 254 : 49}
              value={s[key]}
              onChange={(e) => s.edit(key, e.target.value)}
              disabled={s.pending}
              aria-invalid={!!s.errors[key]}
              aria-describedby={s.errors[key] ? id + key + "err" : undefined}
            />
            {s.errors[key] && (
              <span role="alert" className="error" id={id + key + "err"}>
                {s.errors[key]}
              </span>
            )}
          </label>
        ))}
      </div>
      {s.errors.form && (
        <p role="alert" className="error">
          {s.errors.form}
        </p>
      )}
      <button type="submit" className="btn" disabled={s.pending}>
        {s.pending
          ? "Sending…"
          : placement === "assessment"
            ? "Discuss my AI strategy with Milind"
            : "Request my call"}{" "}
        <ArrowRight size={18} />
      </button>
      <small>
        By submitting, you’re asking me to contact you by phone or email about
        this request. Please leave out client and matter details.{" "}
        <a href="/privacy" target="_blank" rel="noopener">
          Privacy
        </a>
      </small>
      {s.mode === "capture" && (
        <small className="test-note">
          Test mode · Use sample details only. No email will be sent.
        </small>
      )}
    </form>
  );
}
