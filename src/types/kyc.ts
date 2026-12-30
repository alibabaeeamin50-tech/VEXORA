export type VerificationStatus = 
  | 'pending'
  | 'in_review'
  | 'approved'
  | 'rejected';

export type DocumentType = 
  | 'national_id'
  | 'passport'
  | 'driver_license'
  | 'selfie';

export interface KYCDocument {
  id: string;
  type: DocumentType;
  file_url: string;
  uploaded_at: string;
  status: VerificationStatus;
}

export interface KYCProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  national_code: string;
  birth_date: string;
  phone_number: string;
  address: string;
  status: VerificationStatus;
  documents: KYCDocument[];
  submitted_at?: string;
  reviewed_at?: string;
  rejection_reason?: string;
}
