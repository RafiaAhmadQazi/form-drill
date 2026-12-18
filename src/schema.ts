import { z } from "zod";

export const BIO_MAX = 160;

export const settingsSchema = z
  .object({
    displayName: z.string().trim().min(2, "Display name must be at least 2 characters").max(40, "Display name must be at most 40 characters"),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be at most 20 characters")
      .regex(/^[a-z0-9_]+$/, "Use lowercase letters, numbers and underscores only"),
    bio: z.string().max(BIO_MAX, `Bio must be at most ${BIO_MAX} characters`),
    theme: z.enum(["light", "dark", "system"]),
    notifications: z.boolean(),
    newPassword: z.string().min(8, "Password must be at least 8 characters").optional(),
    confirmPassword: z.string().optional(),
  })
  .refine((v) => !v.newPassword || v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type SettingsInput = z.input<typeof settingsSchema>;
export type SettingsValues = z.output<typeof settingsSchema>;
