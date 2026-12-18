"use client";

import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { FormField, FormFieldType, ServiceDTO } from "@/lib/types";
import { getFieldOptionValue } from "@/lib/validators";

const FIELD_TYPES: Array<{ value: FormFieldType; label: string }> = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "tel", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "url", label: "URL" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Dropdown" },
  { value: "date", label: "Date" },
  { value: "password", label: "Password" },
];

interface DraftField {
  key: string;
  name: string;
  label: string;
  type: FormFieldType;
  placeholder: string;
  required: boolean;
  optionsText: string;
}

interface ServiceEditorModalProps {
  open: boolean;
  service: ServiceDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

function toDraft(field: FormField, idx: number): DraftField {
  const optionsText = Array.isArray(field.options)
    ? field.options
        .map((opt) => (typeof opt === "string" ? opt : opt.label || opt.value))
        .join(", ")
    : "";
  return {
    key: `${field.name}-${idx}-${Date.now()}`,
    name: field.name,
    label: field.label,
    type: field.type,
    placeholder: field.placeholder || "",
    required: Boolean(field.required),
    optionsText,
  };
}

function slugifyFieldName(label: string): string {
  const cleaned = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!cleaned) return "field";
  return /^[a-z]/.test(cleaned) ? cleaned : `f_${cleaned}`;
}

export function ServiceEditorModal({
  open,
  service,
  onClose,
  onSaved,
}: ServiceEditorModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [active, setActive] = useState(true);
  const [fields, setFields] = useState<DraftField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (service) {
      setName(service.name);
      setDescription(service.description || "");
      setPrice(String(service.price));
      setActive(service.active);
      setFields(
        Array.isArray(service.formSchema)
          ? service.formSchema.map((f, i) => toDraft(f, i))
          : []
      );
    } else {
      setName("");
      setDescription("");
      setPrice("");
      setActive(true);
      setFields([]);
    }
  }, [open, service]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function addField() {
    setFields((prev) => [
      ...prev,
      {
        key: `draft-${Date.now()}-${prev.length}`,
        name: `field_${prev.length + 1}`,
        label: "",
        type: "text",
        placeholder: "",
        required: true,
        optionsText: "",
      },
    ]);
  }

  function updateField(key: string, patch: Partial<DraftField>) {
    setFields((prev) =>
      prev.map((f) => {
        if (f.key !== key) return f;
        const next = { ...f, ...patch };
        if (patch.label !== undefined && /^field_\d+$/.test(f.name)) {
          next.name = slugifyFieldName(patch.label);
        }
        return next;
      })
    );
  }

  function removeField(key: string) {
    setFields((prev) => prev.filter((f) => f.key !== key));
  }

  function moveField(index: number, delta: -1 | 1) {
    setFields((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError("Service name is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Enter a valid non-negative price.");
      return;
    }

    const formSchema: FormField[] = [];
    const seen = new Set<string>();

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      const fieldName = f.name.trim();
      const label = f.label.trim();
      if (!label) {
        setError(`Field ${i + 1} needs a label.`);
        return;
      }
      if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(fieldName)) {
        setError(`Field "${label}" has an invalid key "${fieldName}".`);
        return;
      }
      if (seen.has(fieldName)) {
        setError(`Duplicate field key "${fieldName}".`);
        return;
      }
      seen.add(fieldName);

      const built: FormField = {
        name: fieldName,
        label,
        type: f.type,
        required: f.required,
      };
      if (f.placeholder.trim()) built.placeholder = f.placeholder.trim();
      if (f.type === "select") {
        const opts = f.optionsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (opts.length === 0) {
          setError(`Dropdown field "${label}" needs at least one option.`);
          return;
        }
        built.options = opts;
      }
      formSchema.push(built);
    }

    setSaving(true);
    try {
      const url = service
        ? `/api/admin/services/${service.id}`
        : "/api/admin/services";
      const method = service ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          price: parsedPrice,
          active,
          formSchema: formSchema.length > 0 ? formSchema : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not save service.");
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving service.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/50 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="sheet-in relative max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[18px] border border-[#e6e4ef] bg-white p-6 shadow-[0_24px_60px_rgba(5,5,5,0.18)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[8px] text-[#71717f] hover:bg-[#f2f0f7] hover:text-[#050505]"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#050505]">
          {service ? "Edit service" : "Add service"}
        </h2>
        <p className="mt-1 text-[14px] text-[#4a4a57]">
          Set pricing and customize the form fields customers fill in when ordering.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#050505]">
                Service name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Account recovery review"
                className="h-11 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#050505]">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Clear summary shown to customers on the service card"
                className="w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 py-2.5 text-[14px] text-[#050505] placeholder:text-[#71717f] focus:border-[#3b0a6b] focus:bg-white"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#050505]">
                  Price (INR)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="999"
                  className="h-11 w-full rounded-[10px] border border-[#dad6e6] bg-[#f8f8fb] px-3.5 font-mono text-[14px] text-[#050505] placeholder:text-[#71717f] tabular-nums focus:border-[#3b0a6b] focus:bg-white"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#050505]">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="h-4 w-4 accent-[#3b0a6b]"
                  />
                  Show on website
                </label>
              </div>
            </div>
          </div>

          <div className="border-t border-[#e6e4ef] pt-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[15px] font-semibold text-[#050505]">
                  Customer form fields
                </h3>
                <p className="mt-0.5 text-[13px] text-[#71717f]">
                  Leave empty to use the default 4 fields (name, mobile, username, email).
                </p>
              </div>
              <button
                type="button"
                onClick={addField}
                className="btn-outline inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium"
              >
                <Plus className="h-4 w-4 text-[#3b0a6b]" strokeWidth={1.8} />
                Add field
              </button>
            </div>

            {fields.length > 0 ? (
              <div className="mt-4 space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.key}
                    className="rounded-[12px] border border-[#e6e4ef] bg-[#f8f8fb] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-[#71717f]">
                        Field {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveField(index, -1)}
                          disabled={index === 0}
                          aria-label="Move up"
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#71717f] hover:bg-white hover:text-[#050505] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveField(index, 1)}
                          disabled={index === fields.length - 1}
                          aria-label="Move down"
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#71717f] hover:bg-white hover:text-[#050505] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeField(field.key)}
                          aria-label="Remove field"
                          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#71717f] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateField(field.key, { label: e.target.value })}
                        placeholder="Label (e.g. Profile URL)"
                        className="h-9 rounded-[8px] border border-[#dad6e6] bg-white px-2.5 text-[13px] text-[#050505]"
                      />
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => updateField(field.key, { name: e.target.value })}
                        placeholder="key_name"
                        className="h-9 rounded-[8px] border border-[#dad6e6] bg-white px-2.5 font-mono text-[12px] text-[#050505]"
                      />
                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(field.key, { type: e.target.value as FormFieldType })
                        }
                        className="h-9 rounded-[8px] border border-[#dad6e6] bg-white px-2.5 text-[13px] text-[#050505]"
                      >
                        {FIELD_TYPES.map((ft) => (
                          <option key={ft.value} value={ft.value}>
                            {ft.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                      <input
                        type="text"
                        value={field.placeholder}
                        onChange={(e) =>
                          updateField(field.key, { placeholder: e.target.value })
                        }
                        placeholder="Placeholder hint (optional)"
                        className="h-9 rounded-[8px] border border-[#dad6e6] bg-white px-2.5 text-[13px] text-[#050505]"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#4a4a57]">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) =>
                            updateField(field.key, { required: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#3b0a6b]"
                        />
                        Required
                      </label>
                    </div>

                    {field.type === "select" ? (
                      <input
                        type="text"
                        value={field.optionsText}
                        onChange={(e) =>
                          updateField(field.key, { optionsText: e.target.value })
                        }
                        placeholder="Options separated by commas (e.g. Standard, Express)"
                        className="mt-3 h-9 w-full rounded-[8px] border border-[#dad6e6] bg-white px-2.5 text-[13px] text-[#050505]"
                      />
                    ) : null}
                  </div>
                ))}

                <div className="rounded-[12px] border border-[#e6e4ef] bg-white p-4">
                  <p className="mb-3 text-[12px] font-semibold text-[#3b0a6b]">
                    Customer Preview
                  </p>
                  <div className="space-y-3">
                    {fields.map((field) => (
                      <div key={`prev-${field.key}`}>
                        <span className="mb-1 block text-[12px] font-medium text-[#050505]">
                          {field.label || "Untitled field"}
                          {!field.required ? (
                            <span className="ml-1.5 font-normal text-[#71717f]">Optional</span>
                          ) : null}
                        </span>
                        {field.type === "select" ? (
                          <select
                            disabled
                            className="h-9 w-full rounded-[8px] border border-[#e5e3ee] bg-[#f8f8fb] px-2.5 text-[13px] text-[#71717f]"
                          >
                            <option>Select an option</option>
                            {field.optionsText
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .map((opt, idx) => {
                                const o = getFieldOptionValue(opt);
                                return <option key={`${o.value}-${idx}`}>{o.label}</option>;
                              })}
                          </select>
                        ) : (
                          <div className="flex h-9 items-center rounded-[8px] border border-[#e5e3ee] bg-[#f8f8fb] px-2.5 text-[13px] text-[#71717f]">
                            {field.placeholder || `${field.type} input`}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#b91c1c]">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e6e4ef] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline h-10 rounded-[10px] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-brand inline-flex h-10 items-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  Saving...
                </>
              ) : (
                "Save Service"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
