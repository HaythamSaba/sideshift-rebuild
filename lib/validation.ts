import { z } from "zod";
import { INDUSTRIES, PLATFORMS } from "@/lib/types";

// Parses a money-ish string ("$5,000", "5 000") to a number, or returns the
// original value untouched when it isn't a clean number (so zod reports it).
const toAmount = (v: unknown) => {
  if (typeof v !== "string") return v;
  const cleaned = v.replace(/[$,\s]/g, "");
  if (cleaned === "") return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : v;
};

const amount = (msg: string) =>
  z
    .number({ error: msg })
    .int("Enter a whole dollar amount")
    .positive(msg);

const optionalAmount = z.preprocess(
  toAmount,
  amount("Enter an amount greater than 0").optional(),
);

const optionalLink = z.preprocess((v) => {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  if (!t) return undefined;
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}, z.string().url("Enter a valid website or App Store link").optional());

export const briefSchema = z.object({
  title: z.string().trim().min(1, "Give the campaign a name").max(120),
  description: z
    .string()
    .trim()
    .max(4000)
    .optional()
    .transform((v) => v || undefined),
  platform: z.enum(PLATFORMS),
  industry: z.enum(INDUSTRIES),
  budgetTotal: z.preprocess(
    toAmount,
    amount("Enter a total budget greater than 0"),
  ),
  budgetPerCreator: optionalAmount,
  referenceLink: optionalLink,
});

export type BriefInput = z.infer<typeof briefSchema>;

export const applicationSchema = z.object({
  briefId: z.string().uuid(),
  pitch: z
    .string()
    .trim()
    .min(10, "Tell the brand why you're a fit (at least 10 characters)")
    .max(2000),
  rate: optionalAmount,
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const signupSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["brand", "creator"]),
  displayName: z.string().min(2, "Enter your name").max(80),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
