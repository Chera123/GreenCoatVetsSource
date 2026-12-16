
"use client";

import type { ReactNode, FormEvent } from "react";

type BookingValidationFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  className?: string;
  children: ReactNode;
};

export function BookingValidationForm({
  action,
  className,
  children,
}: BookingValidationFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;

    if (form.checkValidity()) {
      return;
    }

    event.preventDefault();

    const firstInvalidField =
      form.querySelector<HTMLElement>(":invalid");

    if (!firstInvalidField) {
      return;
    }

    // Scroll the first invalid field into view.
    firstInvalidField.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    // Focus and display the browser's validation message.
    window.setTimeout(() => {
      firstInvalidField.focus({ preventScroll: true });

      if (
        firstInvalidField instanceof HTMLInputElement ||
        firstInvalidField instanceof HTMLSelectElement ||
        firstInvalidField instanceof HTMLTextAreaElement
      ) {
        firstInvalidField.reportValidity();
      }
    }, 400);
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
