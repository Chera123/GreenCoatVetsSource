
"use client";

import { useCallback, useEffect, useState } from "react";
import { AppointmentDateTimeField } from "@/components/site/appointment-datetime-field";

type Doctor = {
  id: string;
  full_name: string;
  branch_id: string | null;
};

type Slot = {
  starts_at: string;
  ends_at: string;
  label: string;
};

type Props = {
  clinicId: string;
  doctors: Doctor[];
  fieldClassName: string;
  optionalDoctor?: boolean;
};

function readFormBranchId(): string {
  if (typeof document === "undefined") return "";

  const el = document.querySelector<HTMLSelectElement>(
    'form[data-booking-form] select[name="branch_id"]'
  );

  return el?.value?.trim() ?? "";
}

function getLocalDateString(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function BookingDoctorSlotPicker({
  clinicId,
  doctors,
  fieldClassName,
  optionalDoctor = false,
}: Props) {
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [startsAt, setStartsAt] = useState("");
  const [branchTick, setBranchTick] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the current time updated so expired slots disappear.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowTick(Date.now());
    }, 15_000);

    const refreshTime = () => {
      setNowTick(Date.now());
    };

    window.addEventListener("focus", refreshTime);
    document.addEventListener("visibilitychange", refreshTime);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshTime);
      document.removeEventListener("visibilitychange", refreshTime);
    };
  }, []);

  // Watch for branch changes in the parent booking form.
  useEffect(() => {
    const el = document.querySelector<HTMLSelectElement>(
      'form[data-booking-form] select[name="branch_id"]'
    );

    const onChange = () => {
      setBranchTick((n) => n + 1);
      setDoctorId("");
      setStartsAt("");
      setSlots([]);
    };

    el?.addEventListener("change", onChange);

    return () => {
      el?.removeEventListener("change", onChange);
    };
  }, []);

  const branchId = readFormBranchId();

  // Use branchTick to refresh the doctor list when the branch changes.
  const filteredDoctors = doctors.filter(
    (doctor) =>
      !branchId ||
      !doctor.branch_id ||
      doctor.branch_id === branchId
  );

  // Only show slots that are still in the future.
  const futureSlots = slots.filter(
    (slot) => new Date(slot.starts_at).getTime() > nowTick
  );

  const loadSlots = useCallback(async () => {
    if (!doctorId || !date) {
      setSlots([]);
      setStartsAt("");
      return;
    }

    const branch = readFormBranchId();

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        clinic_id: clinicId,
        doctor_id: doctorId,
        date,
      });

      if (branch) {
        params.set("branch_id", branch);
      }

      const res = await fetch(
        `/api/booking/slots?${params.toString()}`
      );

      const json = (await res.json()) as {
        slots?: Slot[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error ?? "Could not load slots");
      }

      const list = Array.isArray(json.slots) ? json.slots : [];

      const availableFutureSlots = list.filter(
        (slot) => new Date(slot.starts_at).getTime() > Date.now()
      );

      setSlots(availableFutureSlots);

      if (
        !availableFutureSlots.some(
          (slot) => slot.starts_at === startsAt
        )
      ) {
        setStartsAt("");
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not load available slots"
      );

      setSlots([]);
      setStartsAt("");
    } finally {
      setLoading(false);
    }
  }, [clinicId, date, doctorId, startsAt]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  if (!doctors.length) {
    return null;
  }

  const minDate = getLocalDateString();

  return (
    <div className="space-y-4 sm:col-span-2">
      <p className="text-sm text-on-surface-variant">
        Choose a doctor and an available time slot. Slots reflect
        clinic schedules and existing bookings.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Doctor
          </label>

          <select
            className={fieldClassName}
            name="doctor_id"
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              setStartsAt("");
              setSlots([]);
            }}
            required={!optionalDoctor}
          >
            <option value="">
              {optionalDoctor
                ? "Any available clinician"
                : "Select doctor"}
            </option>

            {filteredDoctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.full_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Date
          </label>

          <input
            className={fieldClassName}
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStartsAt("");
              setSlots([]);
            }}
            required={Boolean(doctorId)}
          />
        </div>
      </div>

      {doctorId && date ? (
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Time slot
          </label>

          {loading ? (
            <p className="text-sm text-on-surface-variant">
              Loading available times…
            </p>
          ) : error ? (
            <p className="text-sm text-red-700">
              {error}
            </p>
          ) : futureSlots.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              No future slots are available on this day. Try another
              date or doctor.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {futureSlots.map((slot) => (
                <button
                  key={slot.starts_at}
                  type="button"
                  onClick={() => {
                    // Check again before selecting the slot.
                    if (
                      new Date(slot.starts_at).getTime() <= Date.now()
                    ) {
                      setStartsAt("");
                      setNowTick(Date.now());
                      void loadSlots();
                      return;
                    }

                    setStartsAt(slot.starts_at);
                  }}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                    startsAt === slot.starts_at
                      ? "border-primary bg-primary text-on-primary"
                      : "border-outline-variant/40 bg-surface-container-low text-on-surface hover:border-primary/40"
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          )}

          <input
            type="hidden"
            name="starts_at"
            value={
              futureSlots.some(
                (slot) => slot.starts_at === startsAt
              )
                ? startsAt
                : ""
            }
            required={Boolean(doctorId)}
          />
        </div>
      ) : optionalDoctor ? (
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Date &amp; time
          </label>

          <AppointmentDateTimeField
            className={fieldClassName}
          />
        </div>
      ) : (
        <input
          type="hidden"
          name="starts_at"
          value=""
        />
      )}
    </div>
  );
}
