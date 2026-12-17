
"use client";

import { useEffect, useMemo, useState } from "react";

type Branch = {
  id: string;
  name: string;
  city: string | null;
};

type BookingBranchSelectorProps = {
  branches: Branch[];
  fieldClassName: string;
};

function isMohaliCity(city: string): boolean {
  const normalized = city.trim().toLowerCase();

  return (
    normalized === "mohali" ||
    normalized === "sahibzada ajit singh nagar" ||
    normalized === "sas nagar"
  );
}

function getCityLabel(city: string): string {
  return isMohaliCity(city) ? "Mohali" : city;
}

export function BookingBranchSelector({
  branches,
  fieldClassName,
}: BookingBranchSelectorProps) {
  const cities = useMemo(() => {
    const uniqueCities = new Map<string, string>();

    branches.forEach((branch) => {
      const city = branch.city?.trim();

      if (!city) return;

      const normalizedCity = city.toLowerCase();

      if (!uniqueCities.has(normalizedCity)) {
        uniqueCities.set(normalizedCity, city);
      }
    });

    return Array.from(uniqueCities.values()).sort((a, b) =>
      getCityLabel(a).localeCompare(getCityLabel(b), undefined, {
        sensitivity: "base",
      })
    );
  }, [branches]);

  const defaultCity = useMemo(
    () => cities.find((city) => isMohaliCity(city)) ?? "",
    [cities]
  );

  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    if (!selectedCity && defaultCity) {
      setSelectedCity(defaultCity);
    }
  }, [defaultCity, selectedCity]);

  const filteredBranches = useMemo(
    () =>
      selectedCity
        ? branches.filter(
            (branch) =>
              branch.city?.trim().toLowerCase() ===
              selectedCity.toLowerCase()
          )
        : [],
    [branches, selectedCity]
  );

  // Automatically select GreenCoatVets Phase 9 for Mohali.
  const defaultBranch = useMemo(
    () =>
      isMohaliCity(selectedCity)
        ? filteredBranches.find(
            (branch) =>
              branch.name.trim().toLowerCase() ===
              "greencoatvets phase 9"
          )
        : undefined,
    [filteredBranches, selectedCity]
  );

  return (
    <>
      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          Location
        </label>

        <select
          className={fieldClassName}
          value={selectedCity}
          onChange={(event) => setSelectedCity(event.target.value)}
          required
        >
          <option value="">Select location</option>

          {cities.map((city) => (
            <option key={city} value={city}>
              {getCityLabel(city)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          Branch
        </label>

        <select
          className={fieldClassName}
          name="branch_id"
          required
          defaultValue={defaultBranch?.id ?? ""}
          disabled={!selectedCity}
          key={selectedCity}
        >
          <option value="">
            {selectedCity ? "Select branch" : "Select location first"}
          </option>

          {filteredBranches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>

        {selectedCity && filteredBranches.length === 0 ? (
          <p className="mt-1 text-xs text-red-600">
            No active branches are currently listed for this location.
          </p>
        ) : null}
      </div>
    </>
  );
}
