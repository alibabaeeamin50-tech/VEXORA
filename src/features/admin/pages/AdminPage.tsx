import { ShieldCheck } from "lucide-react";
import FeaturePlaceholder from "../../../components/ui/FeaturePlaceholder";

export default function AdminPage() {
  return (
    <FeaturePlaceholder
      icon={ShieldCheck}
      eyebrow="CONTROL CENTER / ADMIN"
      title="مرکز مدیریت"
      description="مدیریت کاربران، بررسی درخواست‌های احراز هویت، مشاهده سفارش‌ها و گزارش رویدادهای سیستم."
      stage="مرحله بعد: نقش‌های مدیریتی و API اختصاصی"
    />
  );
}