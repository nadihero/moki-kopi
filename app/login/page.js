import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await getUser()) redirect("/");
  return (
    <main className="login">
      <LoginForm />
    </main>
  );
}
