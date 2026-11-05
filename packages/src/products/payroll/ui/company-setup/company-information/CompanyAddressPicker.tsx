"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Check, ChevronRight, MapPin, Search, X } from "lucide-react";
import {
  CompanyAddressAreaOptions,
  CompanyAddressProvinceOptions,
  CompanyAddressSearchOptions,
  type CompanyAddressSearchOption,
} from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyAddressSuggestions";
import type { CompanyInformationValues } from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";
import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

type AddressValue = Pick<
  CompanyInformationValues,
  "country" | "region" | "province" | "city" | "barangay" | "zip" | "street" | "houseLotBlock" | "houseUnit" | "subdivision"
>;
type Selector = "province" | "city" | "barangay";

export function CompanyAddressPicker({
  currentAddress,
  onApply,
}: {
  currentAddress: AddressValue;
  onApply: (address: AddressValue) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<"search" | "confirm">("search");
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<CompanyAddressSearchOption | null>(null);
  const [draft, setDraft] = useState<AddressValue | null>(null);
  const [selector, setSelector] = useState<Selector | null>(null);
  const [selectorSearch, setSelectorSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (selector) setSelector(null);
      else setIsOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, selector]);

  const matchingPlaces = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return CompanyAddressSearchOptions;
    return CompanyAddressSearchOptions.filter((place) =>
      `${place.label} ${place.description} ${place.searchText}`.toLocaleLowerCase().includes(query),
    );
  }, [search]);

  const selectorOptions = useMemo(() => {
    if (!draft || !selector) return [];
    const areas = CompanyAddressAreaOptions;
    const options =
      selector === "province"
        ? CompanyAddressProvinceOptions
        : selector === "city"
          ? areas.filter((area) => area.province === draft.province).map((area) => area.city)
          : (areas.find((area) => area.province === draft.province && area.city === draft.city)?.barangays ?? []);
    const query = selectorSearch.trim().toLocaleLowerCase();
    return [...new Set(options)].filter((option) => !query || option.toLocaleLowerCase().includes(query));
  }, [draft, selector, selectorSearch]);

  function openPicker() {
    setSearch("");
    setSelectedPlace(null);
    setDraft(null);
    setSelector(null);
    setStep("search");
    setIsOpen(true);
  }

  function choosePlace(place: CompanyAddressSearchOption) {
    setSelectedPlace(place);
    setDraft({ ...place.address });
    setStep("confirm");
  }

  function openSelector(nextSelector: Selector) {
    setSelector(nextSelector);
    setSelectorSearch("");
  }

  function selectOption(value: string) {
    if (!draft || !selector) return;
    if (selector === "province") {
      const matchingArea = CompanyAddressAreaOptions.find((area) => area.province === value);
      setDraft({
        ...draft,
        province: value,
        region: matchingArea?.region ?? "",
        city: "",
        barangay: "",
        zip: "",
        street: "",
        houseLotBlock: "",
        houseUnit: "",
        subdivision: "",
      });
    } else if (selector === "city") {
      const matchingArea = CompanyAddressAreaOptions.find((area) => area.province === draft.province && area.city === value);
      setDraft({
        ...draft,
        city: value,
        region: matchingArea?.region ?? draft.region,
        barangay: "",
        zip: matchingArea?.zip ?? "",
        street: "",
        houseLotBlock: "",
        houseUnit: "",
        subdivision: "",
      });
    } else {
      setDraft({ ...draft, barangay: value });
    }
    setSelector(null);
  }

  function useTypedOption() {
    const value = selectorSearch.trim();
    if (value) selectOption(value);
  }

  function applyAddress() {
    if (!draft || !draft.province || !draft.city) return;
    onApply(draft);
    setIsOpen(false);
  }

  if (!mounted || !isOpen) {
    return (
      <button
        type="button"
        onClick={openPicker}
        className="flex h-11 w-full items-center gap-3 rounded-lg border border-darknavy/10 bg-white px-3 text-left text-sm text-darknavy/65 shadow-sm transition hover:border-skyblue/45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/10"
      >
        <Search className="h-4 w-4 shrink-0 text-darknavy/45" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{getAddressLine(currentAddress) || "Search address, street, barangay, or city"}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-darknavy/40" aria-hidden="true" />
      </button>
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="company-address-picker-title"
        className="relative flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(760px,92vh)] sm:rounded-xl sm:border sm:border-darknavy/10 md:max-w-6xl"
      >
        <div className="hidden min-h-0 flex-1 flex-col md:flex">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-darknavy/10 px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-skyblue/10 text-skyblue">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="company-address-picker-title" className="text-base font-semibold text-darknavy">
                Find company address
              </h2>
              <p className="text-xs text-darknavy/55">Search a place, then confirm its administrative area.</p>
            </div>
            <button
              type="button"
              aria-label="Close address picker"
              onClick={() => setIsOpen(false)}
              className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-darknavy/60 transition hover:bg-darknavy/5"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.18fr)]">
            <div className="flex min-h-0 flex-col border-r border-darknavy/10">
              <div className="border-b border-darknavy/10 p-4">
                <label htmlFor="company-address-desktop-search" className="mb-2 block text-sm font-semibold text-darknavy">
                  Search address
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/50"
                    aria-hidden="true"
                  />
                  <input
                    id="company-address-desktop-search"
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Street, barangay, city, or ZIP code"
                    className={`${ModuleInputDefaultClassName} pl-9 pr-10`}
                  />
                  {search ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-darknavy/45 hover:bg-darknavy/5"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
              <h3 className="shrink-0 px-4 pb-2 pt-4 text-sm font-semibold text-darknavy/60">
                {search ? "Search results" : "Nearby locations"}
              </h3>
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
                {matchingPlaces.length ? (
                  matchingPlaces.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => choosePlace(place)}
                      className={`flex w-full items-start gap-3 rounded-lg border-b border-darknavy/[0.07] px-3 py-3 text-left transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40 ${selectedPlace?.id === place.id ? "bg-skyblue/10" : ""}`}
                    >
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-darknavy/65" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-darknavy">{place.label}</span>
                        <span className="mt-0.5 block text-sm leading-5 text-darknavy/55">
                          {place.description}, {place.address.region}, Philippines
                        </span>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-6 text-sm text-darknavy/55">No matching mock locations. You can complete the address manually.</p>
                )}
              </div>
              <p className="shrink-0 border-t border-darknavy/10 px-4 py-3 text-xs text-darknavy/50">
                Sample locations only · No live map search
              </p>
            </div>
            <div className="flex min-h-0 flex-col bg-offwhite/50">
              {draft ? (
                <>
                  <div className="min-h-0 flex-1 overflow-y-auto p-5">
                    <h3 className="mb-4 text-sm font-semibold text-darknavy">Confirm map location</h3>
                    <MockAddressMapPreview place={selectedPlace} draft={draft} />
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <p className="mb-2 text-sm font-semibold text-darknavy">Address</p>
                        <p className="rounded-lg bg-white px-3 py-2.5 text-sm text-darknavy shadow-sm">
                          {draft.street ? `${draft.street}, ` : ""}
                          {draft.barangay || "Select barangay"}, {draft.city || "Select city"}
                        </p>
                      </div>
                      <div>
                        <p className="mb-2 text-sm font-semibold text-darknavy">Province</p>
                        <button
                          type="button"
                          onClick={() => openSelector("province")}
                          className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45"
                        >
                          <span>{draft.province || "Select province"}</span>
                          <ChevronRight className="h-4 w-4 text-darknavy/45" />
                        </button>
                      </div>
                      <div>
                        <p className="mb-2 text-sm font-semibold text-darknavy">City / Municipality</p>
                        <button
                          type="button"
                          onClick={() => openSelector("city")}
                          disabled={!draft.province}
                          className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/40"
                        >
                          <span>{draft.city || "Select city / municipality"}</span>
                          <ChevronRight className="h-4 w-4 text-darknavy/45" />
                        </button>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="mb-2 text-sm font-semibold text-darknavy">Barangay</p>
                        <button
                          type="button"
                          onClick={() => openSelector("barangay")}
                          disabled={!draft.city}
                          className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/40"
                        >
                          <span>{draft.barangay || "Select barangay"}</span>
                          <ChevronRight className="h-4 w-4 text-darknavy/45" />
                        </button>
                      </div>
                    </div>
                    {selectedPlace && (draft.province !== selectedPlace.address.province || draft.city !== selectedPlace.address.city) ? (
                      <p role="alert" className="mt-3 text-sm font-medium text-coralpink">
                        Choose a province and city that match the selected address.
                      </p>
                    ) : null}
                  </div>
                  <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-darknavy/10 bg-white px-5 py-4">
                    <p className="text-xs text-darknavy/50">Review the location before applying it to the form.</p>
                    <button
                      type="button"
                      onClick={applyAddress}
                      disabled={
                        !draft.province ||
                        !draft.city ||
                        Boolean(
                          selectedPlace && (draft.province !== selectedPlace.address.province || draft.city !== selectedPlace.address.city),
                        )
                      }
                      className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-darknavy px-5 text-sm font-semibold text-white transition hover:bg-darknavy/90 disabled:cursor-not-allowed disabled:bg-darknavy/25"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Use this address
                    </button>
                  </footer>
                </>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col p-5">
                  <h3 className="text-sm font-semibold text-darknavy">Address preview</h3>
                  <div className="mt-4 flex min-h-64 flex-1 items-center justify-center rounded-xl border border-darknavy/10 bg-white p-6 text-center">
                    <div className="max-w-sm">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-skyblue/10 text-skyblue">
                        <MapPin className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-darknavy">Select a location to review it here</p>
                      <p className="mt-1 text-sm text-darknavy/55">
                        Choose a result from the list. You can confirm the province, city, and barangay before applying the address.
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-darknavy/50">Illustrative map preview only. Live map data is not connected.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col md:hidden">
          {step === "search" ? (
            <>
              <header className="flex h-14 shrink-0 items-center gap-3 border-b border-darknavy/10 px-4">
                <button
                  type="button"
                  aria-label="Close address search"
                  onClick={() => setIsOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-darknavy transition hover:bg-darknavy/5"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 id="company-address-picker-title" className="text-base font-semibold text-darknavy">
                  Search address
                </h2>
                <button
                  type="button"
                  aria-label="Close address picker"
                  onClick={() => setIsOpen(false)}
                  className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-darknavy/60 transition hover:bg-darknavy/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>
              <div className="border-b border-darknavy/10 p-4">
                <label htmlFor="company-address-place-search" className="sr-only">
                  Search nearby locations
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/50"
                    aria-hidden="true"
                  />
                  <input
                    id="company-address-place-search"
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search street, barangay, city, or ZIP code"
                    className={`${ModuleInputDefaultClassName} pl-9 pr-10`}
                  />
                  {search ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-darknavy/45 hover:bg-darknavy/5"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
                <h3 className="sticky top-0 bg-white py-3 text-sm font-semibold text-darknavy/60">
                  {search ? "Search results" : "Nearby locations"}
                </h3>
                {matchingPlaces.length ? (
                  matchingPlaces.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => choosePlace(place)}
                      className="flex w-full items-start gap-3 border-b border-darknavy/[0.07] px-1 py-3 text-left transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
                    >
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-darknavy/65" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-darknavy">{place.label}</span>
                        <span className="mt-0.5 block text-sm leading-5 text-darknavy/55">
                          {place.description}, {place.address.region}, Philippines
                        </span>
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="py-6 text-center text-sm text-darknavy/55">
                    No matching mock locations. You can enter the address manually in the form.
                  </p>
                )}
              </div>
              <p className="shrink-0 border-t border-darknavy/10 px-4 py-3 text-xs text-darknavy/50">
                Sample locations for the frontend preview. No live map search is connected.
              </p>
            </>
          ) : draft ? (
            <>
              <header className="flex h-14 shrink-0 items-center justify-between border-b border-darknavy/10 px-4">
                <button
                  type="button"
                  aria-label="Back to address search"
                  onClick={() => setStep("search")}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-darknavy transition hover:bg-darknavy/5"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 id="company-address-picker-title" className="text-base font-semibold text-darknavy">
                  Confirm map location
                </h2>
                <button
                  type="button"
                  aria-label="Close address picker"
                  onClick={() => setIsOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-darknavy/60 transition hover:bg-darknavy/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>
              <MockAddressMapPreview place={selectedPlace} draft={draft} />
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
                <div>
                  <p className="mb-2 text-sm font-semibold text-darknavy">Address</p>
                  <button
                    type="button"
                    onClick={() => setStep("search")}
                    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg bg-offwhite px-3 text-left text-sm text-darknavy transition hover:bg-skyblue/10"
                  >
                    <span className="min-w-0 truncate">
                      {draft.street ? `${draft.street}, ` : ""}
                      {draft.barangay || "Select barangay"}, {draft.city || "Select city"}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-darknavy/45" />
                  </button>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-darknavy">Province</p>
                  <button
                    type="button"
                    onClick={() => openSelector("province")}
                    className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45"
                  >
                    <span>{draft.province || "Select province"}</span>
                    <ChevronRight className="h-4 w-4 text-darknavy/45" />
                  </button>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-darknavy">City / Municipality</p>
                  <button
                    type="button"
                    onClick={() => openSelector("city")}
                    disabled={!draft.province}
                    className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/40"
                  >
                    <span>{draft.city || "Select city / municipality"}</span>
                    <ChevronRight className="h-4 w-4 text-darknavy/45" />
                  </button>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-darknavy">Barangay</p>
                  <button
                    type="button"
                    onClick={() => openSelector("barangay")}
                    disabled={!draft.city}
                    className="flex min-h-11 w-full items-center justify-between rounded-lg border border-darknavy/15 bg-white px-3 text-left text-sm text-darknavy transition hover:border-skyblue/45 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/40"
                  >
                    <span>{draft.barangay || "Select barangay"}</span>
                    <ChevronRight className="h-4 w-4 text-darknavy/45" />
                  </button>
                </div>
                {selectedPlace && (draft.province !== selectedPlace.address.province || draft.city !== selectedPlace.address.city) ? (
                  <p role="alert" className="text-sm font-medium text-coralpink">
                    Choose a province and city that match the selected address.
                  </p>
                ) : null}
                <p className="text-xs text-darknavy/50">Mock map preview. Review the address details before confirming.</p>
              </div>
              <footer className="shrink-0 border-t border-darknavy/10 bg-white p-4">
                <button
                  type="button"
                  onClick={applyAddress}
                  disabled={
                    !draft.province ||
                    !draft.city ||
                    Boolean(
                      selectedPlace && (draft.province !== selectedPlace.address.province || draft.city !== selectedPlace.address.city),
                    )
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-darknavy px-4 text-sm font-semibold text-white transition hover:bg-darknavy/90 disabled:cursor-not-allowed disabled:bg-darknavy/25"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Save location
                </button>
              </footer>
            </>
          ) : null}
        </div>

        {selector && draft ? (
          <div
            className="absolute inset-0 z-10 flex items-end bg-slate-950/45 sm:items-center sm:justify-center sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelector(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="company-address-selector-title"
              className="flex h-[82%] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:h-[min(620px,80vh)] sm:max-w-[460px] sm:rounded-xl"
            >
              <header className="flex h-14 shrink-0 items-center justify-between border-b border-darknavy/10 px-4">
                <button
                  type="button"
                  aria-label="Back to map location"
                  onClick={() => setSelector(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-darknavy hover:bg-darknavy/5"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 id="company-address-selector-title" className="text-base font-semibold text-darknavy">
                  Select {selector === "province" ? "Province" : selector === "city" ? "City / Municipality" : "Barangay"}
                </h2>
                <button
                  type="button"
                  aria-label="Close selector"
                  onClick={() => setSelector(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-darknavy/55 hover:bg-darknavy/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>
              <div className="flex gap-2 overflow-x-auto border-b border-darknavy/10 px-4 py-3 text-sm">
                <button
                  type="button"
                  onClick={() => openSelector("province")}
                  className={`shrink-0 border-b-2 px-1 pb-2 ${selector === "province" ? "border-skyblue font-semibold text-darknavy" : "border-transparent text-darknavy/55"}`}
                >
                  {draft.province || "Province"}
                </button>
                <button
                  type="button"
                  onClick={() => openSelector("city")}
                  disabled={!draft.province}
                  className={`shrink-0 border-b-2 px-1 pb-2 ${selector === "city" ? "border-skyblue font-semibold text-darknavy" : "border-transparent text-darknavy/55"}`}
                >
                  {draft.city || "City"}
                </button>
                <button
                  type="button"
                  onClick={() => openSelector("barangay")}
                  disabled={!draft.city}
                  className={`shrink-0 border-b-2 px-1 pb-2 ${selector === "barangay" ? "border-skyblue font-semibold text-darknavy" : "border-transparent text-darknavy/55"}`}
                >
                  {draft.barangay || "Barangay"}
                </button>
              </div>
              <div className="border-b border-darknavy/10 p-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/45"
                    aria-hidden="true"
                  />
                  <input
                    value={selectorSearch}
                    onChange={(event) => setSelectorSearch(event.target.value)}
                    placeholder={`Search ${selector}`}
                    className={`${ModuleInputDefaultClassName} pl-9`}
                    autoFocus
                  />
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4">
                {selectorOptions.length ? (
                  selectorOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => selectOption(option)}
                      className="flex min-h-12 w-full items-center border-b border-darknavy/[0.07] py-3 text-left text-sm text-darknavy transition hover:bg-skyblue/5"
                    >
                      {option}
                    </button>
                  ))
                ) : (
                  <p className="py-6 text-center text-sm text-darknavy/55">
                    No mock {selector} suggestions. Search and use your own value.
                  </p>
                )}
                {selector === "barangay" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({ ...draft, barangay: "" });
                      setSelector(null);
                    }}
                    className="flex min-h-12 w-full items-center border-b border-darknavy/[0.07] py-3 text-left text-sm font-medium text-darknavy/55 transition hover:bg-skyblue/5"
                  >
                    Skip for now
                  </button>
                ) : null}
                {selectorSearch.trim() &&
                !selectorOptions.some((option) => option.toLocaleLowerCase() === selectorSearch.trim().toLocaleLowerCase()) ? (
                  <button
                    type="button"
                    onClick={useTypedOption}
                    className="mt-3 flex min-h-11 w-full items-center rounded-lg bg-skyblue/10 px-3 text-left text-sm font-semibold text-darknavy"
                  >
                    Use “{selectorSearch.trim()}”
                  </button>
                ) : null}
              </div>
              <p className="shrink-0 border-t border-darknavy/10 px-4 py-3 text-xs text-darknavy/50">
                Examples are mock data. Search to enter a different value.
              </p>
            </section>
          </div>
        ) : null}
      </section>
    </div>,
    document.body,
  );
}

function MockAddressMapPreview({ place, draft }: { place: CompanyAddressSearchOption | null; draft: AddressValue }) {
  return (
    <div className="relative h-56 shrink-0 overflow-hidden border-b border-darknavy/10 bg-[#edf0f4] sm:h-60">
      <svg viewBox="0 0 480 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect width="480" height="240" fill="#edf0f4" />
        <g fill="#e1e5eb" stroke="#d5dae2" strokeWidth="2">
          <path d="M0 8h122l34 35H0zM205 0h76l-31 52h-78zM355 0h125v47h-97zM0 89h95l26 39H0zM201 75h91l-7 48h-96zM348 73h132v43H349zM0 176h116l21 64H0zM176 169h105l22 71H179zM360 159h120v81H350z" />
        </g>
        <g fill="none" stroke="#ffffff" strokeWidth="19" strokeLinecap="round">
          <path d="M-22 68C78 97 126 65 209 94s160 44 302 9" />
          <path d="M160-20c-12 73 15 116 31 161s5 77-13 123" />
        </g>
        <g fill="none" stroke="#c7d1dd" strokeWidth="2">
          <path d="M-22 68C78 97 126 65 209 94s160 44 302 9" />
          <path d="M160-20c-12 73 15 116 31 161s5 77-13 123" />
        </g>
        <path d="M50 32h58M325 45h69M22 151h79M302 202h92M266 18v42M421 125v26" stroke="#d1d7df" strokeWidth="3" />
      </svg>
      <div className="absolute left-3 top-3 rounded-md bg-white/95 px-3 py-2 text-xs font-medium text-darknavy shadow-sm">
        Mock map preview · {draft.city || place?.label}
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[70%] text-skyblue drop-shadow-md">
        <MapPin className="h-9 w-9 fill-skyblue stroke-white" strokeWidth={2.5} aria-hidden="true" />
      </div>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg bg-white px-3 py-2 text-center text-xs font-semibold leading-tight text-darknavy shadow-md">
        Confirm the address details
        <br />
        for your company location
      </div>
      <span className="absolute bottom-2 left-2 rounded bg-white/85 px-1.5 py-1 text-[10px] text-darknavy/55">
        Illustrative preview only
      </span>
    </div>
  );
}

function getAddressLine(address: AddressValue) {
  return [address.houseLotBlock, address.houseUnit, address.street, address.barangay, address.city, address.province]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}
