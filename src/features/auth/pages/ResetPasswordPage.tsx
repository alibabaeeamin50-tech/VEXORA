
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";

import AuthShell from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  const { updatePassword, user, configured } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      toast.error("نشست بازیابی معتبر نیست. دوباره درخواست بازیابی بدهید.");
      return;
    }

    if (password !== confirmation) {
      toast.error("تکرار رمز عبور مطابقت ندارد.");
      return;
    }

    setLoading(true);

    const result = await updatePassword(password);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("رمز عبور با موفقیت تغییر کرد.");
    navigate("/dashboard", { replace: true });
  }

  return (
    <AuthShell
      eyebrow="NEW PASSWORD"
      title="رمز جدید خود را تعیین کنید."
      description="یک رمز عبور قوی برای حساب خود انتخاب کنید."
      footer={
        <>
          به مشکل برخوردید؟
          <Link to="/forgot-password">درخواست بازیابی مجدد</Link>
        </>
      }
    >
      {!user && (
        <div className="auth-alert">
          پس از باز کردن پیوند بازیابی ایمیل، این صفحه را مشاهده کنید.
          {!configured && " اتصال Supabase نیز باید تنظیم شده باشد."}
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          رمز عبور جدید

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={10}
            autoComplete="new-password"
            placeholder="حداقل ۱۰ کاراکتر"
            required
            disabled={!configured || !user || loading}
          />
        </label>

        <label>
          تکرار رمز جدید

          <input
            type="password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            minLength={10}
            autoComplete="new-password"
            placeholder="تکرار رمز جدید"
            required
            disabled={!configured || !user || loading}
          />
        </label>

        <button
          className="auth-submit"
          type="submit"
          disabled={!configured || !user || loading}
        >
          {loading ? "در حال ذخیره..." : "تغییر رمز عبور"}
          {!loading && <KeyRound size={17} />}
        </button>
      </form>
    </AuthShell>
  );
}
