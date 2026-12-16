import PageShell from "@/components/PageShell";

export default function AdminShell({ user, children }) {
  return (
    <PageShell user={user} title="Admin">
      {children}
    </PageShell>
  );
}
