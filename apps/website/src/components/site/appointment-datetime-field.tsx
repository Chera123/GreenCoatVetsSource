
"use client";

import { getMinAppointmentDateTimeLocalValue } from "@saasclinics/lib";
import { useEffect, useState } from "react";

type Props = {
  name?: string;
  required?: boolean;
  className?: string;
};

export function AppointmentDateTimeField({
  name = "starts_at",
  required = true,
  className,
}: Props) {
  const [min, setMin] = useState(() =>
    getMinAppointmentDateTimeLocalValue()
  );

  useEffect(() => {
    const refreshMin = () => {
      setMin(getMinAppointmentDateTimeLocalValue());
    };

    window.addEventListener("focus", refreshMin);
    document.addEventListener("visibilitychange", refreshMin);

    const intervalId = window.setInterval(refreshMin, 30_000);

    return () => {
      window.removeEventListener("focus", refreshMin);
      document.removeEventListener("visibilitychange", refreshMin);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <input
      className={className}
      type="datetime-local"
      name={name}
      required={required}
      min={min}
      onFocus={() => setMin(getMinAppointmentDateTimeLocalValue())}
    />
  );
}
