import { cloneElement, isValidElement, type AriaAttributes } from "react";
import { Label } from "@/components/atoms/Label";
import { Text } from "@/components/atoms/Text";
import type { FormFieldProps } from "@/components/molecules/FormField/types/form-field.types";

export function FormField({
  children,
  error,
  hint,
  label,
  name,
  required,
  tone = "light",
}: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  let control = children;
  if (isValidElement<AriaAttributes & { id?: string }>(children) && children.props.id === name) {
    const existing = children.props["aria-describedby"]?.split(/\s+/) ?? [];
    const ids = [...new Set([...existing, hintId, errorId].filter(Boolean))];
    control = cloneElement(children, {
      "aria-describedby": ids.join(" ") || undefined,
      "aria-invalid": error ? true : children.props["aria-invalid"],
    });
  }
  return (
    <div className="space-y-2">
      <Label className={tone === "dark" ? "text-slate-200" : undefined} htmlFor={name}>
        {label}
        {required ? <span className="ml-1 text-rose-700">*</span> : null}
      </Label>
      {control}
      {hint ? <Text id={hintId} className={tone === "dark" ? "text-slate-400" : undefined} size="sm">{hint}</Text> : null}
      {error ? (
        <p className="text-sm font-medium text-rose-700" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
