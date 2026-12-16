import Link from "next/link";

export default function Profile({ user }) {
  return (
    <div className="profile">
      <img src="/assets/avatar.png" alt="" />
      <div className="who">
        <strong>{user.name}</strong>
        <small>{user.email}</small>
      </div>
      <Link href="/settings" className="more" aria-label="Account settings">
        ⋮
      </Link>
    </div>
  );
}
