
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { toast } from "sonner";

import AuthShell from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export default function ForgotPasswordPage() {
  const { resetPassword, configured } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);

    const result = await resetPassword(email);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    setSent(true);
  }

  return (
    <AuthShell
      eyebrow="ACCOUNT RECOVERY"
      title="بازیابی حساب"
      description="آدرس ایمیل حساب خود را وارد کنید تا پیوند تغییر رمز عبور برایتان ارسال شود."
      footer={
        <>
          رمز عبور را به خاطر آوردید؟
          <Link to="/login">بازگشت به ورود</Link>
        </>
      }
    >
      {sent ? (
        <div className="auth-success-panel">
          <div className="auth-success-mark">
            <Mail size={23} />
          </div>

          <strong>درخواست بازیابی ثبت شد.</strong>

          <p>
            در صورت وجود حساب با این ایمیل، پیام بازیابی برای شما ارسال می‌شود.
          </p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {!configured && (
            <div className="auth-alert">
              اتصال Supabase هنوز تنظیم نشده است.
            </div>
          )}

          <label>
            آدرس ایمیل

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example@email.com"
              required
              disabled={!configured || loading}
            />
          </label>

          <button
            className="auth-submit"
            type="submit"
            disabled={!configured || loading}
          >
            {loading ? "در حال ارسال..." : "ارسال پیوند بازیابی"}
            {!loading && <Mail size={17} />}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
