// types.ts
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;        // ✅ New field (optional)
  company?: string;
  budget?: string;
  message: string;
}


export interface EmailRecipient {
  email: string;
  name?: string;
}

export interface EmailPayload {
  to: EmailRecipient[];
  subject: string;
  htmlContent?: string;
  textContent?: string;
}
