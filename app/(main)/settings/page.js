import PageShell from "@/components/PageShell";
import SettingsForms from "@/components/SettingsForms";
import { getCurrentSession, requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { headers } from "next/headers";

function describeDevice(userAgent = "") {
  const browser = /Edg\//.test(userAgent)
    ? "Microsoft Edge"
    : /OPR\//.test(userAgent)
      ? "Opera"
      : /Firefox\//.test(userAgent)
        ? "Firefox"
        : /Chrome\//.test(userAgent)
          ? "Chrome"
          : /Safari\//.test(userAgent)
            ? "Safari"
            : "Browser tidak dikenal";
  const platform = /Android/.test(userAgent)
    ? "Android"
    : /iPhone|iPad|iPod/.test(userAgent)
      ? "iOS"
      : /Windows/.test(userAgent)
        ? "Windows"
        : /Macintosh|Mac OS X/.test(userAgent)
          ? "macOS"
          : /Linux/.test(userAgent)
            ? "Linux"
            : "Perangkat tidak dikenal";

  return `${browser} • ${platform}`;
}

export default async function SettingsPage() {
  const user = await requireUser();
  const [session, requestHeaders] = await Promise.all([getCurrentSession(user.id), headers()]);
  const activeSession = session
    ? {
        device: describeDevice(requestHeaders.get("user-agent") ?? ""),
        expiresAt: formatDate(session.expiresAt),
      }
    : null;

  return (
    <PageShell user={user} title="Settings">
      <SettingsForms user={user} activeSession={activeSession} />
    </PageShell>
  );
}
