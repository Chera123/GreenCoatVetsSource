"use client";

import { useMemo, useState } from "react";

type Branch = {
  id: string;
  name: string;
  city: string | null;
};

type BookingBranchSelectorProps = {
  branches: Branch[];
  fieldClassName: string;
};

export function BookingBranchSelector({
  branches,
  fieldClassName,
}: BookingBranchSelectorProps) {
  const [selectedCity, setSelectedCity] = useState("");

  const cities = useMemo(() => {
    const uniqueCities = new Map<string, string>();

    branches.forEach((branch) => {
      const city = branch.city?.trim();
      if (!city) return;

      const normalizedCity = city.toLocaleLowerCase();
      if (!uniqueCities.has(normalizedCity)) {
        uniqueCities.set(normalizedCity, city);
      }
    });

    return Array.from(uniqueCities.values()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }, [branches]);

  const filteredBranches = useMemo(
    () =>
      selectedCity
        ? branches.filter(
            (branch) =>
              branch.city?.trim().toLocaleLowerCase() ===
              selectedCity.toLocaleLowerCase()
          )
        : [],
    [branches, selectedCity]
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
              {city}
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
          defaultValue=""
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
          <p className="mt-1 text-xs text-on-surface-variant">
            No active branches are currently listed for this location.
          </p>
        ) : null}
      </div>
    </>
  );
}
