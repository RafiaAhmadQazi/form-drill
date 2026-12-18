import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BIO_MAX, settingsSchema, type SettingsInput, type SettingsValues } from "./schema";

type Props = {
  onSave: (values: Omit<SettingsValues, "confirmPassword">) => void | Promise<void>;
  defaultValues?: Partial<SettingsInput>;
};

type FieldProps = { id: string; label: string; error?: string; hint?: string; children: (a: { "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode };

function Field({ id, label, error, hint, children }: FieldProps) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={id} style={{ display: "block", fontWeight: 600 }}>{label}</label>
      {children({ "aria-invalid": !!error, "aria-describedby": describedBy })}
      {hint && <div id={`${id}-hint`} style={{ fontSize: 12, color: "#555" }}>{hint}</div>}
      {error && <div id={`${id}-error`} role="alert" style={{ color: "#b00020", fontSize: 13 }}>{error}</div>}
    </div>
  );
}

export default function SettingsForm({ onSave, defaultValues }: Props) {
  const {
    register, handleSubmit, watch, reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsInput, unknown, SettingsValues>({
    resolver: zodResolver(settingsSchema),
    mode: "onBlur",
    defaultValues: { displayName: "", email: "", username: "", bio: "", theme: "system", notifications: true, newPassword: "", confirmPassword: "", ...defaultValues },
  });

  const [saved, setSaved] = useState(false);
  const bioLength = (watch("bio") ?? "").length;

  const submit = async (values: SettingsValues) => {
    const { confirmPassword: _c, ...rest } = values;
    const payload = { ...rest, newPassword: rest.newPassword || undefined };
    setSaved(false);
    await onSave(payload);
    setSaved(true);
    reset({ ...values, newPassword: "", confirmPassword: "" });
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate aria-labelledby="settings-title" style={{ maxWidth: 420 }}>
      <h2 id="settings-title">Settings</h2>

      <Field id="displayName" label="Display name" error={errors.displayName?.message}>
        {(a) => <input id="displayName" autoComplete="name" {...a} {...register("displayName")} />}
      </Field>

      <Field id="email" label="Email" error={errors.email?.message}>
        {(a) => <input id="email" type="email" autoComplete="email" {...a} {...register("email")} />}
      </Field>

      <Field id="username" label="Username" hint="3–20 characters: a–z, 0–9, underscore" error={errors.username?.message}>
        {(a) => <input id="username" autoComplete="username" {...a} {...register("username")} />}
      </Field>

      <Field id="bio" label="Bio" hint={`${bioLength}/${BIO_MAX}`} error={errors.bio?.message}>
        {(a) => <textarea id="bio" rows={3} {...a} {...register("bio")} />}
      </Field>

      <Field id="theme" label="Theme" error={errors.theme?.message}>
        {(a) => (
          <select id="theme" {...a} {...register("theme")}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        )}
      </Field>

      <div style={{ marginBottom: 16 }}>
        <input id="notifications" type="checkbox" {...register("notifications")} />{" "}
        <label htmlFor="notifications">Email notifications</label>
      </div>

      <fieldset style={{ marginBottom: 16 }}>
        <legend>Change password (optional)</legend>
        <Field id="newPassword" label="New password" error={errors.newPassword?.message}>
          {(a) => <input id="newPassword" type="password" autoComplete="new-password" {...a} {...register("newPassword", { setValueAs: (v) => (v === "" ? undefined : v) })} />}
        </Field>
        <Field id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.message}>
          {(a) => <input id="confirmPassword" type="password" autoComplete="new-password" {...a} {...register("confirmPassword")} />}
        </Field>
      </fieldset>

      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</button>
      {saved && <p role="status">Settings saved.</p>}
    </form>
  );
}
