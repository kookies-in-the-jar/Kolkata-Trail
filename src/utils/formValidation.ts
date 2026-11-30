import { type FocusEvent, type FormEvent, useCallback, useState } from 'react';

type FormControlElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function getFriendlyMessage(el: FormControlElement): string {
  if (el.validity.valueMissing) {
    return 'This field is required before dispatching.';
  }
  if (el.validity.typeMismatch && el.type === 'email') {
    return 'Enter an email address in the format chronicler@example.com.';
  }
  if (
    el.validity.tooShort &&
    (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
  ) {
    return `Please enter at least ${el.minLength} characters.`;
  }
  if (
    (el.validity.rangeUnderflow || el.validity.rangeOverflow) &&
    el instanceof HTMLInputElement
  ) {
    return `Enter a value between ${el.min} and ${el.max}.`;
  }
  return el.validationMessage || 'Please review this field.';
}

/**
 * Tracks post-interaction field validation state so errors and aria-invalid
 * appear only after blur or submit, never prematurely on initial render.
 */
export function useGazetteFormValidation() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearFieldError = useCallback((name: string) => {
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleFieldBlur = useCallback((e: FocusEvent<FormControlElement>) => {
    const el = e.currentTarget;
    if (!el.name) return;
    if (!el.validity.valid) {
      setErrors((prev) => ({ ...prev, [el.name]: getFriendlyMessage(el) }));
    } else {
      clearFieldError(el.name);
    }
  }, [clearFieldError]);

  const handleFieldChange = useCallback(
    (name: string, el?: FormControlElement | null) => {
      if (!errors[name]) return;
      if (!el || el.validity.valid) {
        clearFieldError(name);
      }
    },
    [clearFieldError, errors]
  );

  const validateOnSubmit = useCallback((e: FormEvent<HTMLFormElement>): boolean => {
    const form = e.currentTarget;
    const nextErrors: Record<string, string> = {};
    let firstInvalid: FormControlElement | null = null;

    for (const rawEl of Array.from(form.elements)) {
      if (
        rawEl instanceof HTMLInputElement ||
        rawEl instanceof HTMLSelectElement ||
        rawEl instanceof HTMLTextAreaElement
      ) {
        if (!rawEl.name || rawEl.disabled) continue;
        if (!rawEl.validity.valid) {
          nextErrors[rawEl.name] = getFriendlyMessage(rawEl);
          if (!firstInvalid) firstInvalid = rawEl;
        }
      }
    }

    setErrors(nextErrors);
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }, []);

  const resetErrors = useCallback(() => {
    setErrors({});
  }, []);

  const getAriaProps = useCallback(
    (name: string, errorId: string, hintId?: string) => {
      const hasError = Boolean(errors[name]);
      const describedBy = [hintId, hasError ? errorId : undefined].filter(Boolean).join(' ');
      return {
        'aria-invalid': (hasError ? 'true' : 'false') as 'true' | 'false',
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        classNameMarker: hasError ? 'user-invalid-fallback' : '',
      };
    },
    [errors]
  );

  return {
    errors,
    handleFieldBlur,
    handleFieldChange,
    validateOnSubmit,
    resetErrors,
    getAriaProps,
  };
}
