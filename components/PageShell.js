import Profile from "./Profile";

export default function PageShell({ user, title, children }) {
  return (
    <>
      <header className="topbar">
        <h1>{title}</h1>
      </header>
      <Profile user={user} />
      <main className="content wide">{children}</main>
    </>
  );
}
