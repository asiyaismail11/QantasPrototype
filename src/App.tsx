import { FormEvent, useEffect, useMemo, useState } from "react";
import qantasLogo from "./assets/qantas-logo.png";

type TripType = "return" | "oneway" | "multi";
type ActiveSection = "book" | "manage" | "checkin";
type Leg = { from: string; to: string; date: string };
type LegErrors = Partial<Record<keyof Leg, string>>;

const airports = [
  { code: "SYD", city: "Sydney", label: "Sydney (SYD)" },
  { code: "MEL", city: "Melbourne", label: "Melbourne (MEL)" },
  { code: "BNE", city: "Brisbane", label: "Brisbane (BNE)" },
  { code: "PER", city: "Perth", label: "Perth (PER)" },
  { code: "AKL", city: "Auckland", label: "Auckland (AKL)" },
  { code: "SIN", city: "Singapore", label: "Singapore (SIN)" },
  { code: "LHR", city: "London", label: "London Heathrow (LHR)" },
  { code: "LAX", city: "Los Angeles", label: "Los Angeles (LAX)" },
];

const initialLegs: Leg[] = [
  { from: "Sydney (SYD)", to: "Melbourne (MEL)", date: "2026-07-18" },
  { from: "Melbourne (MEL)", to: "Auckland (AKL)", date: "2026-07-23" },
];

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "user"
    | "search"
    | "chevron"
    | "plane"
    | "calendar"
    | "users"
    | "swap"
    | "clock"
    | "plus"
    | "close"
    | "check"
    | "globe"
    | "pin";
  className?: string;
}) {
  const paths: Record<string, React.ReactNode> = {
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    plane: <path d="M3 13.5 21 5l-4 14-4.5-5-4.5 2 1-4-6-1.5Z" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="9" r="3" />
        <circle cx="17" cy="10" r="2.5" />
        <path d="M3 20c.5-4 2.5-6 6-6s5.5 2 6 6M15 15c3.5-.5 5.5 1.2 6 4" />
      </>
    ),
    swap: (
      <>
        <path d="M5 8h14l-3-3M19 16H5l3 3" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: <path d="m5 12 4 4L19 6" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function validateLeg(leg: Leg, index: number, legs: Leg[]): LegErrors {
  const errors: LegErrors = {};
  const airportLabels = airports.map((a) => a.label.toLowerCase());
  if (!leg.from) errors.from = "Choose a departure airport";
  else if (!airportLabels.includes(leg.from.toLowerCase()))
    errors.from = "Select an airport from the list";
  if (!leg.to) errors.to = "Choose an arrival airport";
  else if (!airportLabels.includes(leg.to.toLowerCase()))
    errors.to = "Select an airport from the list";
  else if (leg.to.toLowerCase() === leg.from.toLowerCase()) errors.to = "Arrival must be different";
  if (!leg.date) errors.date = "Choose a departure date";
  else if (index > 0 && legs[index - 1].date && leg.date < legs[index - 1].date)
    errors.date = "Date must be after the previous flight";
  return errors;
}

function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  list,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  list?: string;
  icon: "plane" | "calendar";
}) {
  const isValid = value && !error;
  return (
    <label className="group block min-w-0">
      <span className="mb-2 block text-[12px] font-bold uppercase tracking-[.08em] text-[#4b4b4b]">
        {label}
      </span>
      <span
        className={`relative flex h-14 items-center rounded-sm border bg-white transition focus-within:ring-2 focus-within:ring-[#d71920]/15 ${error ? "border-[#c8141c]" : isValid ? "border-[#23854a]" : "border-[#8c8c8c] focus-within:border-[#d71920]"}`}
      >
        <Icon name={icon} className="ml-4 h-5 w-5 shrink-0 text-[#555]" />
        <input
          type={type}
          list={list}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] font-medium text-[#202020] outline-none"
          aria-invalid={Boolean(error)}
        />
        {isValid && <Icon name="check" className="mr-3 h-4 w-4 shrink-0 text-[#23854a]" />}
      </span>
      <span
        className={`mt-1.5 block min-h-4 text-xs font-medium ${error ? "text-[#c8141c]" : "text-transparent"}`}
      >
        {error || "Valid"}
      </span>
    </label>
  );
}

function BookingAccess({ mode }: { mode: "manage" | "checkin" }) {
  const [reference, setReference] = useState("");
  const [surname, setSurname] = useState("");
  const [touched, setTouched] = useState(false);
  const [found, setFound] = useState(false);
  const referenceError =
    touched && !/^[A-Za-z0-9]{6}$/.test(reference.trim())
      ? "Enter your 6-character booking reference"
      : "";
  const surnameError =
    touched && surname.trim().length < 2 ? "Enter the passenger’s last name" : "";

  const submitLookup = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    setFound(/^[A-Za-z0-9]{6}$/.test(reference.trim()) && surname.trim().length >= 2);
  };

  return (
    <form onSubmit={submitLookup} className="booking-shadow bg-white">
      <div className="border-b border-[#dedbd6] px-5 py-5 sm:px-8">
        <p className="text-sm font-bold text-[#b51118]">
          {mode === "manage" ? "Manage booking" : "Check in"}
        </p>
      </div>
      <div className="p-5 sm:p-8">
        <div className="mb-7 max-w-2xl">
          <h2 className="text-2xl font-semibold">
            {mode === "manage" ? "Find your booking" : "Check in for your flight"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#666]">
            {mode === "manage"
              ? "View your itinerary, choose seats, add baggage or update your contact details."
              : "Online check-in opens 24 hours before departure for eligible flights."}
          </p>
        </div>
        <div className="grid max-w-3xl gap-5 md:grid-cols-2">
          <label>
            <span className="mb-2 block text-[12px] font-bold uppercase tracking-[.08em] text-[#4b4b4b]">
              Booking reference
            </span>
            <span
              className={`flex h-14 items-center border bg-white focus-within:ring-2 focus-within:ring-[#d71920]/15 ${referenceError ? "border-[#c8141c]" : reference && touched ? "border-[#23854a]" : "border-[#8c8c8c]"}`}
            >
              <Icon name="plane" className="ml-4 h-5 w-5 text-[#555]" />
              <input
                value={reference}
                onChange={(event) => {
                  setReference(event.target.value.toUpperCase().slice(0, 6));
                  setFound(false);
                  if (touched) setTouched(true);
                }}
                placeholder="e.g. ABC123"
                className="h-full min-w-0 flex-1 px-3 font-medium uppercase outline-none"
                aria-invalid={Boolean(referenceError)}
              />
            </span>
            <span className="mt-1.5 block min-h-4 text-xs font-medium text-[#c8141c]">
              {referenceError}
            </span>
          </label>
          <label>
            <span className="mb-2 block text-[12px] font-bold uppercase tracking-[.08em] text-[#4b4b4b]">
              Passenger last name
            </span>
            <span
              className={`flex h-14 items-center border bg-white focus-within:ring-2 focus-within:ring-[#d71920]/15 ${surnameError ? "border-[#c8141c]" : surname && touched ? "border-[#23854a]" : "border-[#8c8c8c]"}`}
            >
              <Icon name="user" className="ml-4 h-5 w-5 text-[#555]" />
              <input
                value={surname}
                onChange={(event) => {
                  setSurname(event.target.value);
                  setFound(false);
                  if (touched) setTouched(true);
                }}
                placeholder="As shown on your booking"
                className="h-full min-w-0 flex-1 px-3 font-medium outline-none"
                aria-invalid={Boolean(surnameError)}
              />
            </span>
            <span className="mt-1.5 block min-h-4 text-xs font-medium text-[#c8141c]">
              {surnameError}
            </span>
          </label>
        </div>
        <div className="mt-4 flex flex-col items-start gap-4 border-t border-[#dedbd6] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <a href="#" className="text-sm font-bold text-[#b51118] hover:underline">
            Where can I find my booking reference?
          </a>
          <button
            type="submit"
            className="h-14 w-full bg-[#d71920] px-9 text-sm font-bold text-white hover:bg-[#b51218] sm:w-auto"
          >
            {mode === "manage" ? "Find booking" : "Check in"}
          </button>
        </div>
        {found && (
          <div className="mt-6 flex items-start gap-3 border-l-4 border-[#23854a] bg-[#edf7f0] p-4 text-sm">
            <Icon name="check" className="h-5 w-5 shrink-0 text-[#23854a]" />
            <div>
              <strong>Details confirmed.</strong>
              <br />
              <span className="text-[#555]">
                {mode === "manage"
                  ? "Your booking is ready to view and manage."
                  : "You’re eligible to continue to online check-in."}
              </span>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

const sampleFlights = [
  {
    id: "QF401",
    number: "QF 401",
    depart: "06:00",
    arrive: "07:35",
    duration: "1h 35m",
    stops: 0,
    aircraft: "Boeing 737-800",
    price: 189,
    label: "Red e-Deal",
  },
  {
    id: "QF419",
    number: "QF 419",
    depart: "08:00",
    arrive: "09:35",
    duration: "1h 35m",
    stops: 0,
    aircraft: "Boeing 737-800",
    price: 219,
    label: "Flex",
  },
  {
    id: "QF435",
    number: "QF 435",
    depart: "10:30",
    arrive: "12:05",
    duration: "1h 35m",
    stops: 0,
    aircraft: "Airbus A220",
    price: 246,
    label: "Flex",
  },
  {
    id: "QF453",
    number: "QF 453",
    depart: "14:15",
    arrive: "15:50",
    duration: "1h 35m",
    stops: 0,
    aircraft: "Boeing 737-800",
    price: 204,
    label: "Red e-Deal",
  },
];

function FlightResults({
  leg,
  returnDate,
  passengers,
  onBack,
}: {
  leg: Leg;
  returnDate: string;
  passengers: string;
  onBack: () => void;
}) {
  const [sort, setSort] = useState("recommended");
  const [timeFilter, setTimeFilter] = useState("any");
  const [selected, setSelected] = useState<string | null>(null);
  const [continued, setContinued] = useState(false);

  const flights = useMemo(() => {
    const filtered = sampleFlights.filter((flight) => {
      const hour = Number(flight.depart.slice(0, 2));
      if (timeFilter === "morning") return hour < 12;
      if (timeFilter === "afternoon") return hour >= 12;
      return true;
    });
    return [...filtered].sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "departure"
          ? a.depart.localeCompare(b.depart)
          : 0,
    );
  }, [sort, timeFilter]);

  const selectedFlight = sampleFlights.find((flight) => flight.id === selected);

  return (
    <div className="min-h-screen bg-[#f4f3f1] text-[#202020]">
      <div className="bg-[#323232] px-5 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-[1240px] justify-between">
          <span>Flight search results</span>
          <span>Prices shown in AUD</span>
        </div>
      </div>
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex h-[78px] max-w-[1240px] items-center px-5">
          <button
            onClick={onBack}
            className="flex items-center gap-2"
            aria-label="Back to homepage"
          >
            <img src={qantasLogo} alt="" className="h-16 w-[70px] object-contain" />
            <span className="text-lg font-bold tracking-[.14em]">QANTAS</span>
          </button>
          <div className="ml-auto hidden items-center gap-8 text-xs font-bold uppercase tracking-[.08em] sm:flex">
            <span className="text-[#b51118]">1 · Choose flights</span>
            <span className="text-[#888]">2 · Review</span>
            <span className="text-[#888]">3 · Passenger details</span>
          </div>
        </div>
      </header>

      <main>
        <section className="bg-[#2b2b2b] px-5 py-7 text-white">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <button
                onClick={onBack}
                className="mb-3 flex items-center gap-1 text-xs font-bold text-white/75 hover:text-white"
              >
                <Icon name="chevron" className="h-4 w-4 rotate-90" /> Back to search
              </button>
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-2xl font-semibold">{leg.from.split(" (")[0]}</p>
                  <p className="mt-1 text-xs text-white/65">{leg.from.match(/\((.*?)\)/)?.[1]}</p>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <span className="h-px w-10 bg-white/35" />
                  <Icon name="plane" />
                  <span className="h-px w-10 bg-white/35" />
                </div>
                <div>
                  <p className="text-2xl font-semibold">{leg.to.split(" (")[0]}</p>
                  <p className="mt-1 text-xs text-white/65">{leg.to.match(/\((.*?)\)/)?.[1]}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div>
                <span className="block text-xs text-white/60">Depart</span>
                {leg.date}
              </div>
              {returnDate && (
                <div>
                  <span className="block text-xs text-white/60">Return</span>
                  {returnDate}
                </div>
              )}
              <div>
                <span className="block text-xs text-white/60">Travellers</span>
                {passengers.split(",")[0]}
              </div>
              <button onClick={onBack} className="self-end border-b border-white pb-0.5 font-bold">
                Change search
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-10">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.15em] text-[#b51118]">
                Departing flight
              </p>
              <h1 className="mt-2 text-3xl font-light">
                Choose your flight to {leg.to.split(" (")[0]}
              </h1>
              <p className="mt-2 text-sm text-[#666]">{flights.length} direct flights available</p>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold">
              Sort by
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-11 border border-[#999] bg-white px-3"
              >
                <option value="recommended">Recommended</option>
                <option value="price">Lowest price</option>
                <option value="departure">Departure time</option>
              </select>
            </label>
          </div>

          <div className="grid gap-7 lg:grid-cols-[230px_1fr]">
            <aside className="h-fit border border-[#d8d5d0] bg-white p-5">
              <div className="flex items-center justify-between border-b pb-4">
                <h2 className="font-bold">Filter flights</h2>
                <button
                  onClick={() => setTimeFilter("any")}
                  className="text-xs font-bold text-[#b51118]"
                >
                  Reset
                </button>
              </div>
              <fieldset className="pt-5">
                <legend className="mb-4 text-sm font-bold">Departure time</legend>
                {[
                  ["any", "Any time"],
                  ["morning", "Before 12:00"],
                  ["afternoon", "After 12:00"],
                ].map(([value, label]) => (
                  <label key={value} className="mb-3 flex items-center gap-3 text-sm">
                    <input
                      type="radio"
                      name="time"
                      value={value}
                      checked={timeFilter === value}
                      onChange={() => setTimeFilter(value)}
                      className="h-4 w-4 accent-[#d71920]"
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
              <div className="mt-5 border-t pt-5">
                <p className="text-sm font-bold">Stops</p>
                <label className="mt-3 flex items-center gap-3 text-sm">
                  <input type="checkbox" checked readOnly className="h-4 w-4 accent-[#d71920]" />{" "}
                  Direct only
                </label>
              </div>
            </aside>

            <div className="space-y-4">
              {flights.map((flight) => {
                const isSelected = selected === flight.id;
                return (
                  <article
                    key={flight.id}
                    className={`border bg-white transition ${isSelected ? "border-[#d71920] ring-2 ring-[#d71920]/10" : "border-[#d8d5d0] hover:border-[#888]"}`}
                  >
                    <button
                      onClick={() => {
                        setSelected(flight.id);
                        setContinued(false);
                      }}
                      className="grid w-full gap-5 p-5 text-left sm:grid-cols-[110px_1fr_160px] sm:items-center sm:p-6"
                    >
                      <div>
                        <p className="font-bold">{flight.number}</p>
                        <p className="mt-1 text-xs text-[#777]">Qantas · {flight.aircraft}</p>
                      </div>
                      <div className="flex items-center">
                        <div>
                          <p className="text-xl font-semibold">{flight.depart}</p>
                          <p className="text-xs text-[#666]">{leg.from.match(/\((.*?)\)/)?.[1]}</p>
                        </div>
                        <div className="mx-5 flex flex-1 flex-col items-center">
                          <span className="text-xs text-[#777]">{flight.duration}</span>
                          <span className="my-1 h-px w-full bg-[#aaa]" />
                          <span className="text-[11px] font-semibold text-[#555]">Direct</span>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-semibold">{flight.arrive}</p>
                          <p className="text-xs text-[#666]">{leg.to.match(/\((.*?)\)/)?.[1]}</p>
                        </div>
                      </div>
                      <div className="border-t pt-4 text-left sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 sm:text-right">
                        <p className="text-xs text-[#666]">from</p>
                        <p className="text-2xl font-bold">${flight.price}</p>
                        <p className="text-xs text-[#666]">{flight.label} · per adult</p>
                      </div>
                    </button>
                    {isSelected && (
                      <div className="flex flex-col gap-3 border-t border-[#e4e1dc] bg-[#faf9f7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <span className="flex items-center gap-2 text-sm font-semibold text-[#176c38]">
                          <Icon name="check" className="h-4 w-4" /> Flight selected
                        </span>
                        <button
                          onClick={() => setContinued(true)}
                          className="h-11 bg-[#d71920] px-7 text-sm font-bold text-white hover:bg-[#b51218]"
                        >
                          Continue with this flight
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
              {continued && selectedFlight && (
                <div className="border-l-4 border-[#23854a] bg-[#eaf5ed] p-5">
                  <p className="font-bold">Flight {selectedFlight.number} added to your trip.</p>
                  <p className="mt-1 text-sm text-[#555]">
                    Frame 2 is connected successfully. The next prototype step would be the trip
                    review page.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("book");
  const [tripType, setTripType] = useState<TripType>("return");
  const [legs, setLegs] = useState<Leg[]>(initialLegs);
  const [returnDate, setReturnDate] = useState("2026-07-27");
  const [passengers, setPassengers] = useState("1 Adult, Economy");
  const [touched, setTouched] = useState(false);
  const [searched, setSearched] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(9 * 60 + 42);
  const [showSession, setShowSession] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (sessionEnded) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((value) => {
        const next = Math.max(0, value - 1);
        if (next === 120) setShowSession(true);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionEnded]);

  const errors = useMemo(() => legs.map((leg, index) => validateLeg(leg, index, legs)), [legs]);
  const hasReturnDateError = tripType === "return" && (!returnDate || returnDate < legs[0].date);
  const hasErrors = errors.some((error) => Object.keys(error).length) || hasReturnDateError;
  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const updateLeg = (index: number, field: keyof Leg, value: string) => {
    setTouched(true);
    setSearched(false);
    setLegs((current) => current.map((leg, i) => (i === index ? { ...leg, [field]: value } : leg)));
  };

  const addLeg = () => {
    const last = legs[legs.length - 1];
    setLegs([...legs, { from: last.to, to: "", date: last.date }]);
  };

  const swapAirports = (index: number) => {
    setTouched(true);
    setLegs((current) =>
      current.map((leg, i) => (i === index ? { ...leg, from: leg.to, to: leg.from } : leg)),
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!hasErrors) {
      setSearched(true);
      setShowResults(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openSection = (section: ActiveSection) => {
    setActiveSection(section);
    setMobileOpen(false);
    window.setTimeout(
      () => document.getElementById("booking-panel")?.scrollIntoView({ behavior: "smooth" }),
      0,
    );
  };

  if (showResults) {
    return (
      <FlightResults
        leg={legs[0]}
        returnDate={tripType === "return" ? returnDate : ""}
        passengers={passengers}
        onBack={() => {
          setShowResults(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f3f1] text-[#1f1f1f]">
      <div className="bg-[#323232] px-5 py-2 text-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 text-xs">
          <span className="hidden sm:inline">
            Book with confidence · Flexible options on eligible fares
          </span>
          <button
            onClick={() => setShowSession(true)}
            className="ml-auto flex items-center gap-2 rounded px-2 py-1 font-semibold hover:bg-white/10"
          >
            <Icon name="clock" className="h-4 w-4" />
            {sessionEnded ? (
              "Session ended"
            ) : (
              <>
                Session reserved for <span className="tabular-nums">{time}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <header className="relative z-20 border-b border-black/10 bg-white">
        <div className="mx-auto flex h-[78px] max-w-[1240px] items-center px-5">
          <a href="#" className="mr-6 flex items-center gap-2 lg:mr-10" aria-label="Qantas home">
            <img src={qantasLogo} alt="" className="h-16 w-[70px] object-contain" />
            <span className="text-lg font-bold tracking-[.14em] text-[#252525] lg:text-xl">
              QANTAS
            </span>
          </a>
          <nav className="hidden h-full items-center gap-5 text-sm font-semibold md:flex lg:gap-7">
            {[
              ["Book a trip", "book"],
              ["Manage booking", "manage"],
              ["Check in", "checkin"],
              ["Frequent Flyer", ""],
            ].map(([item, section]) => (
              <a
                key={item}
                href="#"
                onClick={(event) => {
                  if (section) {
                    event.preventDefault();
                    openSection(section as ActiveSection);
                  }
                }}
                className={`flex h-full items-center border-b-2 ${activeSection === section ? "border-[#d71920] text-[#b51118]" : "border-transparent hover:text-[#b51118]"}`}
              >
                {item}
              </a>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-5 xl:flex">
            <button className="flex items-center gap-2 text-sm font-semibold">
              <Icon name="globe" /> AU · English
            </button>
            <button aria-label="Search">
              <Icon name="search" />
            </button>
          </div>
          <button className="ml-auto flex items-center gap-2 rounded-sm border border-[#2e2e2e] px-3 py-2.5 text-sm font-bold hover:bg-[#f4f3f1] xl:ml-5 xl:px-4">
            <Icon name="user" />
            <span className="hidden sm:inline">Log in</span>
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="ml-2 p-2 md:hidden"
            aria-label="Open menu"
          >
            <span className="block h-0.5 w-6 bg-black before:block before:h-0.5 before:w-6 before:-translate-y-2 before:bg-black after:block after:h-0.5 after:w-6 after:translate-y-[6px] after:bg-black" />
          </button>
        </div>
        {mobileOpen && (
          <div className="border-t bg-white px-5 py-4 md:hidden">
            {[
              ["Book a trip", "book"],
              ["Manage booking", "manage"],
              ["Check in", "checkin"],
              ["Frequent Flyer", ""],
              ["Log in", ""],
            ].map(([item, section]) => (
              <a
                href="#"
                key={item}
                onClick={(event) => {
                  if (section) {
                    event.preventDefault();
                    openSection(section as ActiveSection);
                  }
                }}
                className="block border-b py-3 font-semibold"
              >
                {item}
              </a>
            ))}
          </div>
        )}
      </header>

      <main>
        <section className="hero relative min-h-[390px] overflow-visible bg-[#2b4c66]">
          <div className="absolute inset-0 bg-gradient-to-r from-[#071724]/90 via-[#0c2433]/50 to-transparent" />
          <div className="relative mx-auto max-w-[1240px] px-5 pb-36 pt-14 text-white">
            <p className="mb-3 text-sm font-bold uppercase tracking-[.2em] text-white/80">
              where to next?
            </p>
            <h1 className="max-w-2xl text-4xl font-light leading-tight sm:text-5xl">
              Let’s find your way there
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/90">
              Search flights across Australia and around the world
            </p>
          </div>
        </section>

        <section
          id="booking-panel"
          className="relative z-10 mx-auto -mt-28 max-w-[1240px] scroll-mt-6 px-4 pb-16 sm:px-5"
        >
          {activeSection === "book" ? (
            <form onSubmit={submit} className="booking-shadow bg-white">
              <div className="flex overflow-x-auto border-b border-[#dedbd6] px-5 sm:px-8">
                {(["return", "oneway", "multi"] as TripType[]).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => {
                      setTripType(type);
                      setTouched(false);
                      setSearched(false);
                    }}
                    className={`relative min-w-fit px-5 py-5 text-sm font-bold transition ${tripType === type ? "text-[#b51118]" : "text-[#555] hover:text-black"}`}
                  >
                    {type === "return" ? "Return" : type === "oneway" ? "One way" : "Multi-city"}
                    {tripType === type && (
                      <span className="absolute inset-x-3 bottom-0 h-[3px] bg-[#d71920]" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-8">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {tripType === "multi" ? "Build your itinerary" : "Search flights"}
                    </h2>
                    <p className="mt-1 text-sm text-[#666]">
                      {tripType === "multi"
                        ? "Add up to 6 flights. Dates and routes are checked as you go."
                        : "Enter your travel details below."}
                    </p>
                  </div>
                  {touched && !hasErrors && (
                    <div className="flex items-center gap-2 rounded-full bg-[#e9f5ed] px-3 py-1.5 text-xs font-bold text-[#176c38]">
                      <Icon name="check" className="h-4 w-4" /> All details look good
                    </div>
                  )}
                </div>

                <datalist id="airports">
                  {airports.map((airport) => (
                    <option key={airport.code} value={airport.label} />
                  ))}
                </datalist>

                {(tripType === "multi" ? legs : legs.slice(0, 1)).map((leg, index) => (
                  <div
                    key={index}
                    className={`${index > 0 ? "mt-6 border-t border-[#dedbd6] pt-6" : ""}`}
                  >
                    {tripType === "multi" && (
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#292929] text-xs font-bold text-white">
                            {index + 1}
                          </span>
                          <span className="font-bold">Flight {index + 1}</span>
                        </div>
                        {index > 1 && (
                          <button
                            type="button"
                            onClick={() => setLegs(legs.filter((_, i) => i !== index))}
                            className="flex items-center gap-1 text-sm font-semibold text-[#b51118]"
                          >
                            <Icon name="close" className="h-4 w-4" /> Remove
                          </button>
                        )}
                      </div>
                    )}
                    <div
                      className={`grid items-start gap-3 ${tripType === "multi" ? "lg:grid-cols-[1fr_40px_1fr_.72fr]" : "lg:grid-cols-[1fr_40px_1fr_.8fr_.8fr]"}`}
                    >
                      <Field
                        label="From"
                        value={leg.from}
                        onChange={(v) => updateLeg(index, "from", v)}
                        error={touched ? errors[index]?.from : undefined}
                        list="airports"
                        icon="plane"
                      />
                      <button
                        type="button"
                        onClick={() => swapAirports(index)}
                        className="mt-[30px] flex h-12 w-10 items-center justify-center rounded-full text-[#555] hover:bg-[#f2f0ed]"
                        aria-label="Swap departure and arrival"
                      >
                        <Icon name="swap" />
                      </button>
                      <Field
                        label="To"
                        value={leg.to}
                        onChange={(v) => updateLeg(index, "to", v)}
                        error={touched ? errors[index]?.to : undefined}
                        list="airports"
                        icon="pin"
                      />
                      <Field
                        label="Depart"
                        type="date"
                        value={leg.date}
                        onChange={(v) => updateLeg(index, "date", v)}
                        error={touched ? errors[index]?.date : undefined}
                        icon="calendar"
                      />
                      {tripType === "return" && (
                        <Field
                          label="Return"
                          type="date"
                          value={returnDate}
                          onChange={(value) => {
                            setReturnDate(value);
                            setTouched(true);
                            setSearched(false);
                          }}
                          error={
                            touched && hasReturnDateError
                              ? returnDate
                                ? "Must be after departure"
                                : "Choose a return date"
                              : undefined
                          }
                          icon="calendar"
                        />
                      )}
                    </div>
                  </div>
                ))}

                {tripType === "multi" && legs.length < 6 && (
                  <button
                    type="button"
                    onClick={addLeg}
                    className="mt-5 flex items-center gap-2 text-sm font-bold text-[#b51118] hover:underline"
                  >
                    <Icon name="plus" className="h-5 w-5" /> Add another flight
                  </button>
                )}

                <div className="mt-7 flex flex-col items-stretch justify-between gap-5 border-t border-[#dedbd6] pt-6 sm:flex-row sm:items-end">
                  <label className="block sm:w-[300px]">
                    <span className="mb-2 block text-[12px] font-bold uppercase tracking-[.08em] text-[#4b4b4b]">
                      Passengers & cabin
                    </span>
                    <span className="flex h-14 items-center border border-[#8c8c8c] bg-white">
                      <Icon name="users" className="ml-4 h-5 w-5 text-[#555]" />
                      <select
                        value={passengers}
                        onChange={(e) => setPassengers(e.target.value)}
                        className="h-full flex-1 bg-transparent px-3 text-[15px] font-medium outline-none"
                      >
                        <option>1 Adult, Economy</option>
                        <option>2 Adults, Economy</option>
                        <option>1 Adult, Premium Economy</option>
                        <option>1 Adult, Business</option>
                      </select>
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="h-14 bg-[#d71920] px-10 text-sm font-bold text-white transition hover:bg-[#b51218] focus:ring-4 focus:ring-red-200"
                  >
                    Search flights
                  </button>
                </div>

                {searched && (
                  <div className="mt-6 flex items-start gap-3 border-l-4 border-[#23854a] bg-[#edf7f0] p-4 text-sm">
                    <Icon name="check" className="h-5 w-5 shrink-0 text-[#23854a]" />
                    <div>
                      <strong>Ready to search.</strong>
                      <br />
                      <span className="text-[#555]">
                        Your itinerary is valid. Flight results would open next.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </form>
          ) : (
            <BookingAccess mode={activeSection} />
          )}

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              [
                "Explore more, for less",
                "Discover sale fares and limited-time offers.",
                "View flight deals",
              ],
              [
                "Your trip, your way",
                "Manage your booking, seats and extras in one place.",
                "Manage booking",
              ],
              ["Earn Qantas Points", "Make every journey more rewarding.", "Join Frequent Flyer"],
            ].map(([title, text, link], i) => (
              <article
                key={title}
                className={`min-h-52 border border-[#dedbd6] bg-white p-6 ${i === 0 ? "md:col-span-1" : ""}`}
              >
                <span className="mb-7 flex h-10 w-10 items-center justify-center rounded-full bg-[#f7e8e8] text-[#b51118]">
                  <Icon name={i === 0 ? "plane" : i === 1 ? "calendar" : "user"} />
                </span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#666]">{text}</p>
                <a
                  href="#"
                  className="mt-5 inline-block text-sm font-bold text-[#b51118] underline decoration-transparent underline-offset-4 hover:decoration-current"
                >
                  {link}
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-[#242424] px-5 py-8 text-sm text-white/70">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4">
          <span>© Qantas Airways Limited</span>
          <div className="flex gap-6">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Accessibility</a>
          </div>
        </div>
      </footer>

      {showSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-title"
        >
          <div className="w-full max-w-md bg-white p-7 shadow-2xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f7e8e8] text-[#b51118]">
              <Icon name="clock" className="h-6 w-6" />
            </div>
            {sessionEnded ? (
              <>
                <h2 id="session-title" className="text-2xl font-semibold">
                  Your session has ended
                </h2>
                <p className="mt-3 leading-6 text-[#5c5c5c]">
                  Your booking session is no longer active. Start a new session when you’re ready
                  to continue.
                </p>
                <div className="mt-7 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSecondsLeft(15 * 60);
                      setSessionEnded(false);
                      setShowSession(false);
                    }}
                    className="h-12 bg-[#d71920] px-6 text-sm font-bold text-white hover:bg-[#b51218]"
                  >
                    Start a new session
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 id="session-title" className="text-2xl font-semibold">
                  Still planning your trip?
                </h2>
                <p className="mt-3 leading-6 text-[#5c5c5c]">
                  For your security, this session will end in{" "}
                  <strong className="text-[#242424]">{time}</strong>. Extend your session to keep
                  your itinerary and entered details.
                </p>
                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSecondsLeft(0);
                      setSessionEnded(true);
                    }}
                    className="h-12 px-5 text-sm font-bold text-[#4a4a4a]"
                  >
                    End session
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSecondsLeft(15 * 60);
                      setShowSession(false);
                    }}
                    className="h-12 bg-[#d71920] px-6 text-sm font-bold text-white hover:bg-[#b51218]"
                  >
                    Extend session
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
