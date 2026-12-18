import type { FormField, FormFieldType } from "./types";

const ALLOWED_TYPES: FormFieldType[] = [
  "text",
  "email",
  "number",
  "tel",
  "textarea",
  "select",
  "password",
  "url",
  "date",
];

const ALLOWED_KEYS = new Set([
  "name",
  "label",
  "type",
  "placeholder",
  "required",
  "options",
  "min",
  "max",
  "step",
]);

export const DEFAULT_ORDER_FIELDS: FormField[] = [
  {
    name: "name",
    label: "Full name",
    type: "text",
    placeholder: "Your full name",
    required: true,
  },
  {
    name: "mobile",
    label: "Mobile number",
    type: "tel",
    placeholder: "+91 98765 43210",
    required: true,
  },
  {
    name: "instagramUsername",
    label: "Instagram username",
    type: "text",
    placeholder: "@handle",
    required: true,
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    placeholder: "you@example.com",
    required: true,
  },
];

export function normalizeEmail(email: unknown): string {
  return String(email ?? "")
    .trim()
    .toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateFormSchema(
  formSchema: unknown
): { valid: true; value: FormField[] | null } | { valid: false; message: string } {
  if (formSchema === null || formSchema === undefined) {
    return { valid: true, value: null };
  }

  if (!Array.isArray(formSchema)) {
    return { valid: false, message: "Form schema must be an array." };
  }

  const seenNames = new Set<string>();
  const cleaned: FormField[] = [];

  for (let i = 0; i < formSchema.length; i++) {
    const raw = formSchema[i];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { valid: false, message: `Invalid form field at position ${i + 1}.` };
    }

    const field = raw as Record<string, unknown>;

    for (const key of Object.keys(field)) {
      if (!ALLOWED_KEYS.has(key)) {
        return {
          valid: false,
          message: `Unknown property "${key}" in form field ${i + 1}.`,
        };
      }
    }

    if (typeof field.name !== "string" || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(field.name)) {
      return {
        valid: false,
        message: `Invalid field name at position ${i + 1}. Use letters, numbers, _ or -.`,
      };
    }

    if (seenNames.has(field.name)) {
      return { valid: false, message: `Duplicate field name "${field.name}".` };
    }
    seenNames.add(field.name);

    if (typeof field.label !== "string" || !field.label.trim()) {
      return { valid: false, message: `Field "${field.name}" must have a label.` };
    }

    if (typeof field.type !== "string" || !ALLOWED_TYPES.includes(field.type as FormFieldType)) {
      return {
        valid: false,
        message: `Invalid type for field "${field.name}".`,
      };
    }

    if (field.required !== undefined && typeof field.required !== "boolean") {
      return {
        valid: false,
        message: `The required flag for "${field.name}" must be true or false.`,
      };
    }

    if (field.placeholder !== undefined && typeof field.placeholder !== "string") {
      return {
        valid: false,
        message: `Placeholder for "${field.name}" must be a string.`,
      };
    }

    if (field.type === "select") {
      if (!Array.isArray(field.options) || field.options.length === 0) {
        return {
          valid: false,
          message: `Select field "${field.name}" requires at least one option.`,
        };
      }
    }

    if (field.min !== undefined && (typeof field.min !== "number" || !Number.isFinite(field.min))) {
      return { valid: false, message: `Minimum for "${field.name}" must be a number.` };
    }

    if (field.max !== undefined && (typeof field.max !== "number" || !Number.isFinite(field.max))) {
      return { valid: false, message: `Maximum for "${field.name}" must be a number.` };
    }

    if (
      field.step !== undefined &&
      (typeof field.step !== "number" || !Number.isFinite(field.step))
    ) {
      return { valid: false, message: `Step for "${field.name}" must be a number.` };
    }

    cleaned.push({
      name: field.name,
      label: field.label.trim(),
      type: field.type as FormFieldType,
      ...(field.placeholder ? { placeholder: field.placeholder.trim() } : {}),
      required: Boolean(field.required),
      ...(field.type === "select"
        ? { options: field.options as FormField["options"] }
        : {}),
      ...(field.min !== undefined ? { min: field.min } : {}),
      ...(field.max !== undefined ? { max: field.max } : {}),
      ...(field.step !== undefined ? { step: field.step } : {}),
    });
  }

  return { valid: true, value: cleaned.length > 0 ? cleaned : null };
}

export function validateCustomerDetails(
  rawDetails: unknown,
  formSchema: FormField[] | null
):
  | { valid: true; value: Record<string, string> }
  | { valid: false; message: string } {
  if (!rawDetails || typeof rawDetails !== "object" || Array.isArray(rawDetails)) {
    return { valid: false, message: "Customer details are required." };
  }

  const details = rawDetails as Record<string, unknown>;
  const fields = formSchema && formSchema.length > 0 ? formSchema : DEFAULT_ORDER_FIELDS;
  const output: Record<string, string> = {};

  for (const field of fields) {
    const rawValue = details[field.name];
    const stringValue =
      field.type === "email" ? normalizeEmail(rawValue) : String(rawValue ?? "").trim();

    if (field.required && !stringValue) {
      return { valid: false, message: `${field.label} is required.` };
    }

    if (stringValue && field.type === "email" && !isValidEmail(stringValue)) {
      return { valid: false, message: `Enter a valid email for ${field.label}.` };
    }

    if (stringValue && field.type === "url") {
      try {
        new URL(stringValue);
      } catch {
        return { valid: false, message: `Enter a valid URL for ${field.label}.` };
      }
    }

    if (stringValue) {
      output[field.name] = stringValue;
    }
  }

  return { valid: true, value: output };
}

export function formatINR(amount: number | string): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDateShort(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function serializeService(service: {
  id: number;
  name: string;
  description: string | null;
  price: { toString(): string } | number | string;
  active: boolean;
  formSchema: unknown;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    price: Number(service.price),
    active: service.active,
    formSchema: Array.isArray(service.formSchema) ? (service.formSchema as FormField[]) : null,
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  };
}

export function getFieldOptionValue(option: string | { label: string; value: string }): {
  label: string;
  value: string;
} {
  if (typeof option === "string") {
    return { label: option, value: option };
  }
  return { label: option.label || option.value, value: option.value || option.label };
}
