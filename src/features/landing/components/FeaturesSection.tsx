import {
  ArrowLeft,
  CandlestickChart,
  ChartNoAxesCombined,
  LayoutDashboard,
  ShieldCheck,
  UserCheck,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

type Props = {
  isAuthenticated: boolean;
};

const features = [
  {
    to: "/markets",
    icon: ChartNoAxesCombined,
    title: "بازار زنده",
    description:
      "جدول کامل بازارهای تومانی با نمودارک تغییرات، جست‌وجو و فیلتر صعودی و نزولی.",
    access: "دسترسی آزاد",
  },
  {
    to: "/dashboard",
    icon: LayoutDashboard,
    title: "داشبورد تحلیلی",
    description:
      "آمار لحظه‌ای بازار، سهم حجم معاملات، پیشروها و میانبرهای فضای معاملاتی.",
    access: "با حساب کاربری",
  },
  {
    to: "/trade",
    icon: CandlestickChart,
    title: "ترمینال معاملات",
    description:
      "نمودار شمعی با حجم، میانگین متحرک، RSI، MACD و نمودار عمق دفتر سفارش.",
    access: "با حساب کاربری",
  },
  {
    to: "/wallet",
    icon: Wallet,
    title: "کیف پول",
    description:
      "مدیریت دارایی‌ها و گردش حساب در فضای آزمایشی VEXORA.",
    access: "با حساب کاربری",
  },
  {
    to: "/verification",
    icon: UserCheck,
    title: "احراز هویت",
    description:
      "ثبت اطلاعات هویتی، بارگذاری مدارک و پیگیری وضعیت تأیید حساب.",
    access: "با حساب کاربری",
  },
  {
    to: "/login",
    icon: ShieldCheck,
    title: "امنیت حساب",
    description:
      "ورود امن، بازیابی رمز عبور و کنترل دسترسی مبتنی بر نقش.",
    access: "همه کاربران",
  },
] as const;

export default function FeaturesSection({
  isAuthenticated,
}: Props) {
  return (
    <section
      className="landing-section"
      id="features"
    >
      <div className="landing-container">
        <div className="landing-section-head">
          <div>
            <span className="landing-eyebrow">
              PRODUCT FOUNDATION
            </span>
            <h2>فضای معاملاتی یکپارچه VEXORA</h2>
            <p>
              از دیدن بازار تا تحلیل نمودار و
              مدیریت حساب؛ همه بخش‌ها به هم
              متصل‌اند.
            </p>
          </div>
        </div>

        <div className="landing-feature-grid">
          {features.map(
            ({
              to,
              icon: Icon,
              title,
              description,
              access,
            }) => (
              <Link
                to={to}
                className="landing-feature-tile"
                key={title}
              >
                <div className="landing-feature-tile-top">
                  <span className="landing-feature-icon">
                    <Icon size={21} />
                  </span>

                  <span className="landing-feature-access">
                    {access}
                  </span>
                </div>

                <h3>{title}</h3>

                <p>{description}</p>

                <span className="landing-feature-more">
                  {to === "/login" &&
                  isAuthenticated
                    ? "مدیریت حساب"
                    : "ورود به بخش"}
                  <ArrowLeft size={14} />
                </span>
              </Link>
            ),
          )}
        </div>

        <div className="landing-cta-band">
          <div>
            <h2>
              آماده‌اید بازار را دقیق‌تر ببینید؟
            </h2>
            <p>
              ساخت حساب چند ثانیه طول می‌کشد و
              بلافاصله به داشبورد و ترمینال
              معاملات دسترسی پیدا می‌کنید.
            </p>
          </div>

          <div className="landing-cta-band-actions">
            <Link
              to={
                isAuthenticated
                  ? "/dashboard"
                  : "/register"
              }
              className="landing-cta"
            >
              {isAuthenticated
                ? "ورود به داشبورد"
                : "ساخت حساب کاربری"}
              <ArrowLeft size={17} />
            </Link>

            <Link
              to="/markets"
              className="landing-cta landing-cta-ghost"
            >
              مشاهده بازار
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
