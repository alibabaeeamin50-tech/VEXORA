
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";

import AuthShell from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { signIn, configured } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const redirectFrom = (
    location.state as {
      from?: { pathname?: string; search?: string };
    } | null
  )?.from;

  const destination = redirectFrom?.pathname
    ? `${redirectFrom.pathname}${redirectFrom.search ?? ""}`
    : "/dashboard";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);

    const result = await signIn(email, password);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("با موفقیت وارد حساب شدید.");
    navigate(destination, { replace: true });
  }

  return (
    <AuthShell
      eyebrow="WELCOME BACK"
      title="خوش برگشتید."
      description="برای ورود به فضای معاملاتی VEXORA اطلاعات حساب خود را وارد کنید."
      footer={
        <>
          حساب کاربری ندارید؟
          <Link to="/register">ایجاد حساب جدید</Link>
        </>
      }
    >
      {!configured && (
        <div className="auth-alert">
          اتصال Supabase هنوز تنظیم نشده است. ابتدا فایل
          <b> .env.local </b>
          را تکمیل و سرور را مجدداً اجرا کنید.
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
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

          <div className="auth-password-field">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="رمز عبور حساب"
              autoComplete="current-password"
              required
              disabled={!configured || loading}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="نمایش یا مخفی کردن رمز"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        <div className="auth-form-options">
          <Link to="/forgot-password">
            رمز عبور را فراموش کرده‌اید؟
          </Link>
        </div>

        <button
          className="auth-submit"
          type="submit"
          disabled={!configured || loading}
        >
          {loading ? "در حال ورود..." : "ورود به حساب"}
          {!loading && <LogIn size={17} />}
        </button>
      </form>
    </AuthShell>
  );
}
