
"use client";

import type { ReactNode, FormEvent } from "react";

type BookingValidationFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  className?: string;
  children: ReactNode;
};

type ValidatableField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

function getErrorMessage(field: ValidatableField): string {
  const validity = field.validity;

  if (validity.valueMissing) {
    return field.type === "checkbox"
      ? "Please accept this consent before continuing."
      : "This field is required.";
  }

  if (validity.typeMismatch) {
    return "Please enter a valid email address.";
  }

  if (validity.patternMismatch) {
    return field.name.includes("phone")
      ? "Please enter a valid phone number."
      : "Please enter a valid value.";
  }

  if (validity.tooShort) {
    const minLength =
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement
        ? field.minLength
        : 0;

    return `Please enter at least ${minLength} characters.`;
  }

  if (validity.tooLong) {
    const maxLength =
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement
        ? field.maxLength
        : 0;

    return `Please enter no more than ${maxLength} characters.`;
  }

  if (validity.rangeUnderflow) {
    return "Please select a valid date or value.";
  }

  if (validity.rangeOverflow) {
    return "The selected value is outside the allowed range.";
  }

  if (validity.badInput) {
    return "Please enter a valid value.";
  }

  return "Please check this field.";
}

function getVisibleInvalidFields(
  form: HTMLFormElement
): ValidatableField[] {
  return Array.from(form.elements).filter(
    (element): element is ValidatableField => {
      if (
        !(
          element instanceof HTMLInputElement ||
          element instanceof HTMLSelectElement ||
          element instanceof HTMLTextAreaElement
        )
      ) {
        return false;
      }

      if (!element.willValidate || element.disabled) {
        return false;
      }

      if (element.getClientRects().length === 0) {
        return false;
      }

      return !element.validity.valid;
    }
  );
}

function clearFieldError(field: ValidatableField) {
  field.removeAttribute("aria-invalid");

  const errorId = field.dataset.validationErrorId;

  if (errorId) {
    document.getElementById(errorId)?.remove();
    delete field.dataset.validationErrorId;
  }
}

function showFieldError(
  field: ValidatableField,
  index: number
) {
  clearFieldError(field);

  const error = document.createElement("p");
  const errorId = `booking-validation-error-${index}`;

  error.id = errorId;
  error.textContent = getErrorMessage(field);
  error.setAttribute("role", "alert");

  error.className =
    "mt-1.5 text-sm font-medium text-red-600";

  field.setAttribute("aria-invalid", "true");
  field.dataset.validationErrorId = errorId;

  const target =
    field instanceof HTMLInputElement &&
    field.type === "checkbox" &&
    field.closest("label")
      ? field.closest("label")!
      : field;

  target.insertAdjacentElement("afterend", error);

  // Remove the error as soon as the customer corrects the field.
  const clearWhenValid = () => {
    if (field.validity.valid) {
      clearFieldError(field);
    }
  };

  field.addEventListener("input", clearWhenValid);
  field.addEventListener("change", clearWhenValid);
}

export function BookingValidationForm({
  action,
  className,
  children,
}: BookingValidationFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;

    // Clear previous validation messages.
    form
      .querySelectorAll("[data-validation-error-id]")
      .forEach((element) => {
        if (
          element instanceof HTMLInputElement ||
          element instanceof HTMLSelectElement ||
          element instanceof HTMLTextAreaElement
        ) {
          clearFieldError(element);
        }
      });

    const invalidFields = getVisibleInvalidFields(form);

    // Allow normal server submission when all fields are valid.
    if (invalidFields.length === 0) {
      return;
    }

    event.preventDefault();

    // Display an error below every visible invalid field.
    invalidFields.forEach((field, index) => {
      showFieldError(field, index);
    });

    const firstInvalidField = invalidFields[0];

    if (!firstInvalidField) {
      return;
    }

    // Scroll directly to the first invalid field.
    window.setTimeout(() => {
      const rect = firstInvalidField.getBoundingClientRect();

      const targetPosition =
        window.scrollY + rect.top - 130;

      window.scrollTo({
        top: Math.max(0, targetPosition),
        behavior: "smooth",
      });

      // Focus without triggering another browser scroll.
      firstInvalidField.focus({
        preventScroll: true,
      });
    }, 100);
  }

  return (
    <form
      action={action}
      onSubmit={handleSubmit}
      noValidate
      data-booking-form
      className={className}
    >
      {children}
    </form>
  );
}
