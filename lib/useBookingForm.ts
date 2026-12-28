"use client";

import { useState, useCallback } from "react";

export type FieldRule = {
  required?: string;
  minLength?: { value: number; message: string };
  pattern?: { value: RegExp; message: string };
};

export type FormErrors<T extends Record<string, string>> = Partial<Record<keyof T, string>>;

/**
 * Lightweight React Hook Form-style validation hook for SSP HOTEL booking & checkout forms.
 * Exposes the same ergonomic contract (register, handleSubmit, errors, watch, setValue, reset).
 */
export function useBookingForm<T extends Record<string, string>>(defaultValues: T) {
  const [values, setValues] = useState<T>(defaultValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [rulesMap] = useState<Map<keyof T, FieldRule>>(() => new Map());

  const setValue = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const register = useCallback(
    <K extends keyof T>(name: K, rules?: FieldRule) => {
      if (rules) rulesMap.set(name, rules);
      return {
        name: String(name),
        value: values[name],
        onChange: (
          e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
        ) => {
          setValue(name, e.target.value as T[K]);
        },
      };
    },
    [values, rulesMap, setValue]
  );

  const validate = useCallback((): boolean => {
    const nextErrors: FormErrors<T> = {};
    rulesMap.forEach((rule, key) => {
      const val = (values[key] ?? "").trim();
      if (rule.required && !val) {
        nextErrors[key] = rule.required;
      } else if (rule.minLength && val.length < rule.minLength.value) {
        nextErrors[key] = rule.minLength.message;
      } else if (rule.pattern && val && !rule.pattern.value.test(val)) {
        nextErrors[key] = rule.pattern.message;
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [rulesMap, values]);

  const handleSubmit = useCallback(
    (onValid: (data: T) => void | Promise<void>) =>
      async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!validate()) return;
        await onValid(values);
      },
    [validate, values]
  );

  const reset = useCallback(
    (next?: T) => {
      setValues(next ?? defaultValues);
      setErrors({});
    },
    [defaultValues]
  );

  return {
    values,
    errors,
    register,
    setValue,
    validate,
    handleSubmit,
    reset,
  };
}
