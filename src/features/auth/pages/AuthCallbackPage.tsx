
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthShell from "../components/AuthShell";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "../../../lib/supabase";

export default function AuthCallbackPage() {
  const navigate = useNavigate();

  const [message, setMessage] = useState(
    "در حال تأیید حساب کاربری...",
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setMessage("اتصال Supabase تنظیم نشده است.");
      return;
    }

    const supabase = getSupabaseClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          navigate("/dashboard", { replace: true });
        }
      },
    );

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setMessage("تأیید حساب ناموفق بود. دوباره وارد شوید.");
        return;
      }

      if (data.session) {
        navigate("/dashboard", { replace: true });
        return;
      }

      setMessage(
        "در حال تکمیل تأیید ایمیل هستیم. اگر صفحه تغییر نکرد، دوباره وارد حساب شوید.",
      );
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <AuthShell
      eyebrow="EMAIL VERIFICATION"
      title="در حال بررسی حساب شما"
      description={message}
      footer={null}
    >
      <div className="auth-loading-indicator" />
    </AuthShell>
  );
}
