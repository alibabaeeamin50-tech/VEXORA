import { useState } from "react";
import { 
  ShieldCheck, 
  User, 
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  IdCard,
  Camera
} from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNotification } from "../../../hooks/useNotification";
import type { VerificationStatus } from "../../../types/kyc";

export default function VerificationPage() {
  const { user: _user } = useAuth();
  const { success, warning, error: notifyError } = useNotification();
  
  const [status, setStatus] = useState<VerificationStatus>('pending');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    nationalCode: '',
    birthDate: '',
    phoneNumber: '',
    address: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<{
    nationalId?: File;
    selfie?: File;
  }>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (type: 'nationalId' | 'selfie') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        notifyError('حجم فایل نباید بیشتر از 5 مگابایت باشد');
        return;
      }
      setUploadedFiles(prev => ({ ...prev, [type]: file }));
      success('فایل با موفقیت آپلود شد');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!uploadedFiles.nationalId || !uploadedFiles.selfie) {
      warning('لطفاً تمام مدارک مورد نیاز را آپلود کنید');
      return;
    }

    // Simulate submission
    setStatus('in_review');
    success('اطلاعات شما با موفقیت ارسال شد و در حال بررسی است');
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'pending':
        return (
          <div className="kyc-status-badge status-pending">
            <Clock size={16} />
            <span>در انتظار تکمیل</span>
          </div>
        );
      case 'in_review':
        return (
          <div className="kyc-status-badge status-review">
            <AlertCircle size={16} />
            <span>در حال بررسی</span>
          </div>
        );
      case 'approved':
        return (
          <div className="kyc-status-badge status-approved">
            <CheckCircle size={16} />
            <span>تأیید شده</span>
          </div>
        );
      case 'rejected':
        return (
          <div className="kyc-status-badge status-rejected">
            <XCircle size={16} />
            <span>رد شده</span>
          </div>
        );
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div className="page-heading-copy">
          <span className="section-eyebrow">IDENTITY / VERIFICATION</span>
          <h1>احراز هویت</h1>
        </div>
      </div>

      <div className="kyc-container">
        <div className="kyc-status-card">
          <div className="kyc-status-header">
            <ShieldCheck size={32} />
            <div>
              <h3>وضعیت احراز هویت</h3>
              {getStatusBadge()}
            </div>
          </div>
          
          <div className="kyc-status-info">
            {status === 'pending' && (
              <p>لطفاً اطلاعات هویتی خود را تکمیل و مدارک مورد نیاز را آپلود کنید.</p>
            )}
            {status === 'in_review' && (
              <p>مدارک شما در حال بررسی است. این فرآیند معمولاً تا 24 ساعت طول می‌کشد.</p>
            )}
            {status === 'approved' && (
              <p>احراز هویت شما با موفقیت تأیید شد. اکنون می‌توانید از تمام امکانات استفاده کنید.</p>
            )}
            {status === 'rejected' && (
              <p>متأسفانه مدارک شما تأیید نشد. لطفاً مدارک جدید با کیفیت بهتر ارسال کنید.</p>
            )}
          </div>
        </div>

        {(status === 'pending' || status === 'rejected') && (
          <form className="kyc-form" onSubmit={handleSubmit}>
            <div className="kyc-section">
              <h3 className="kyc-section-title">
                <User size={20} />
                اطلاعات شخصی
              </h3>
              
              <div className="kyc-form-grid">
                <div className="kyc-form-field">
                  <label htmlFor="firstName">نام</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="نام خود را وارد کنید"
                    required
                  />
                </div>

                <div className="kyc-form-field">
                  <label htmlFor="lastName">نام خانوادگی</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="نام خانوادگی خود را وارد کنید"
                    required
                  />
                </div>

                <div className="kyc-form-field">
                  <label htmlFor="nationalCode">کد ملی</label>
                  <input
                    type="text"
                    id="nationalCode"
                    name="nationalCode"
                    value={formData.nationalCode}
                    onChange={handleInputChange}
                    placeholder="کد ملی 10 رقمی"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                  />
                </div>

                <div className="kyc-form-field">
                  <label htmlFor="birthDate">تاریخ تولد</label>
                  <input
                    type="date"
                    id="birthDate"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="kyc-form-field">
                  <label htmlFor="phoneNumber">شماره موبایل</label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="09123456789"
                    pattern="09[0-9]{9}"
                    required
                  />
                </div>

                <div className="kyc-form-field kyc-form-field-full">
                  <label htmlFor="address">آدرس کامل</label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="آدرس کامل محل سکونت خود را وارد کنید"
                    rows={3}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="kyc-section">
              <h3 className="kyc-section-title">
                <IdCard size={20} />
                بارگذاری مدارک
              </h3>
              
              <div className="kyc-upload-grid">
                <div className="kyc-upload-card">
                  <div className="kyc-upload-icon">
                    <IdCard size={32} />
                  </div>
                  <h4>تصویر کارت ملی</h4>
                  <p>تصویر واضح از کارت ملی خود آپلود کنید</p>
                  
                  <label className="kyc-upload-button">
                    <Upload size={18} />
                    {uploadedFiles.nationalId ? 'تغییر فایل' : 'انتخاب فایل'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload('nationalId')}
                      hidden
                    />
                  </label>
                  
                  {uploadedFiles.nationalId && (
                    <div className="kyc-upload-success">
                      <CheckCircle size={16} />
                      {uploadedFiles.nationalId.name}
                    </div>
                  )}
                </div>

                <div className="kyc-upload-card">
                  <div className="kyc-upload-icon">
                    <Camera size={32} />
                  </div>
                  <h4>تصویر سلفی</h4>
                  <p>سلفی واضح از خود با کارت ملی آپلود کنید</p>
                  
                  <label className="kyc-upload-button">
                    <Upload size={18} />
                    {uploadedFiles.selfie ? 'تغییر فایل' : 'انتخاب فایل'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload('selfie')}
                      hidden
                    />
                  </label>
                  
                  {uploadedFiles.selfie && (
                    <div className="kyc-upload-success">
                      <CheckCircle size={16} />
                      {uploadedFiles.selfie.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="kyc-upload-note">
                <AlertCircle size={16} />
                <span>فرمت مجاز: JPG، PNG - حداکثر حجم: 5 مگابایت</span>
              </div>
            </div>

            <div className="kyc-form-actions">
              <button type="submit" className="button button-primary">
                <ShieldCheck size={18} />
                ارسال درخواست احراز هویت
              </button>
            </div>
          </form>
        )}

        {status === 'in_review' && (
          <div className="kyc-review-info">
            <Clock size={48} />
            <h3>مدارک شما در حال بررسی است</h3>
            <p>تیم ما در حال بررسی اطلاعات و مدارک ارسالی شما است.</p>
            <p>نتیجه بررسی از طریق ایمیل و پنل کاربری به اطلاع شما خواهد رسید.</p>
          </div>
        )}

        {status === 'approved' && (
          <div className="kyc-success-info">
            <CheckCircle size={48} />
            <h3>احراز هویت با موفقیت انجام شد</h3>
            <p>اکنون می‌توانید از تمام امکانات پلتفرم استفاده کنید.</p>
          </div>
        )}
      </div>
    </div>
  );
}