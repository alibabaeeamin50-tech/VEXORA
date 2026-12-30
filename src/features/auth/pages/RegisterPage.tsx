
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import AuthShell from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, configured } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast.error("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }

    if (!acceptedTerms) {
      toast.error("برای ادامه باید شرایط استفاده را تأیید کنید.");
      return;
    }

    setLoading(true);

    const result = await signUp(email, password, fullName);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setRegistered(true);
      return;
    }

    toast.success("حساب شما با موفقیت ایجاد شد.");
    navigate("/dashboard", { replace: true });
  }

  return (
    <AuthShell
      eyebrow="CREATE YOUR ACCOUNT"
      title={registered ? "حساب شما ساخته شد." : "به VEXORA بپیوندید."}
      description={
        registered
          ? "برای فعال‌سازی حساب، ایمیل ارسال‌شده را بررسی کنید."
          : "حساب خود را ایجاد کنید و وارد فضای معاملاتی شوید."
      }
      footer={
        <>
          قبلاً حساب ساخته‌اید؟
          <Link to="/login">ورود به حساب</Link>
        </>
      }
    >
      {registered ? (
        <div className="auth-success-panel">
          <div className="auth-success-mark">✓</div>
          <strong>ایمیل تأیید ارسال شد.</strong>
          <p>
            صندوق ورودی ایمیل خود را بررسی کنید و روی پیوند فعال‌سازی کلیک کنید.
            در صورت نیاز پوشه هرزنامه را هم بررسی کنید.
          </p>
          <Link className="auth-secondary-button" to="/login">
            بازگشت به ورود
          </Link>
        </div>
      ) : (
        <>
          {!configured && (
            <div className="auth-alert">
              ابتدا اطلاعات اتصال Supabase را در فایل .env.local تنظیم کنید.
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              نام و نام خانوادگی
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="نام کامل شما"
                autoComplete="name"
                minLength={2}
                required
                disabled={!configured || loading}
              />
            </label>

            <label>
              ایمیل
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="example@email.com"
                autoComplete="email"
                required
                disabled={!configured || loading}
              />
            </label>

            <label>
              رمز عبور
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="حداقل ۱۰ کاراکتر"
                autoComplete="new-password"
                minLength={10}
                required
                disabled={!configured || loading}
              />
            </label>

            <label>
              تکرار رمز عبور
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="رمز عبور را دوباره وارد کنید"
                autoComplete="new-password"
                minLength={10}
                required
                disabled={!configured || loading}
              />
            </label>

            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                disabled={!configured || loading}
              />
              <span>
                شرایط استفاده و سیاست حفظ حریم خصوصی را مطالعه کرده‌ام و می‌پذیرم.
              </span>
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={!configured || loading}
            >
              {loading ? "در حال ایجاد حساب..." : "ایجاد حساب کاربری"}
              {!loading && <UserPlus size={17} />}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
