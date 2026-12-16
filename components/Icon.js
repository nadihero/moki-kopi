const PATHS = {
  logout: <path d="M14 4H8a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h6M9 12h12m-4-4 4 4-4 4" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  filter: (
    <>
      <circle cx="7" cy="7" r="3" />
      <circle cx="17" cy="17" r="3" />
      <path d="M14 7h7M3 17h7" />
    </>
  ),
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
