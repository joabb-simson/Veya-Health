export function IconHome({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
    </svg>
  );
}

export function IconPlan({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="5"
        y="3.5"
        width="14"
        height="17"
        rx="3"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
      />
      <path
        d="M8.5 9h7M8.5 13h7M8.5 17h4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconAsk({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 6.5A3.5 3.5 0 0 1 8.5 3h7A3.5 3.5 0 0 1 19 6.5v5A3.5 3.5 0 0 1 15.5 15H11l-4 3.2V15H8.5A3.5 3.5 0 0 1 5 11.5v-5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
      />
      <circle cx="9.2" cy="9" r="1" fill="currentColor" />
      <circle cx="12" cy="9" r="1" fill="currentColor" />
      <circle cx="14.8" cy="9" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconFamily({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth={active ? 2.2 : 2} />
      <circle cx="16.5" cy="9" r="2.4" stroke="currentColor" strokeWidth={active ? 2.2 : 2} />
      <path
        d="M4 19c.4-3 2.5-4.5 5-4.5s4.6 1.5 5 4.5M13.5 14.8c1.4-.5 3.2-.3 4.5 1.3.5.7.8 1.5.9 2.4"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconBell({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9.5a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13.5 6 9.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
      />
      <path d="M10 18.5a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconDoctor({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3v6M9 6h6"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 2}
        strokeLinecap="round"
      />
      <circle cx="12" cy="15" r="6" stroke="currentColor" strokeWidth={active ? 2.2 : 2} />
    </svg>
  );
}

export function IconPatient() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 19.5c1-3.8 3.4-5.5 7-5.5s6 1.7 7 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconCaregiver() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="8.5" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M3.5 19c.5-3.2 2.4-4.7 5-4.7 1.6 0 2.9.5 3.8 1.4M13 15.2c1.3-.5 3-.3 4.3 1.2.6.7 1 1.6 1.1 2.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconStethoscope() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 3v7a6 6 0 0 0 12 0V3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M9 3v2M15 3v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18.5" cy="17.5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 12.5c1.4.4 2.5 1.6 2.5 3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconShield({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5 5.5 6.2v5.1c0 4.1 2.7 7.3 6.5 8.7 3.8-1.4 6.5-4.6 6.5-8.7V6.2L12 3.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.7}
        strokeLinejoin="round"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.12 : 0}
      />
      <path
        d="M9.5 12.2 11.2 14l3.5-4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
