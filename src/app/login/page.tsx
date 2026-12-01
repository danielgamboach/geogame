import { getDict } from "@/lib/i18n/server";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const { t } = await getDict();
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4 py-16">
      <h1 className="text-3xl font-black tracking-tight">{t.loginTitle}</h1>
      <p className="text-muted-foreground">{t.loginDesc}</p>
      <LoginForm t={t} />
    </div>
  );
}
