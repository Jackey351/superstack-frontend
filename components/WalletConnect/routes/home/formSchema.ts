import { z } from 'zod';

export const formSchema = z.object({
  emailOrPhone: z.string().optional(),
  countryCode: z.string().optional(),
  phoneNumber: z.string().optional(),
});

export const defaultValues: z.infer<typeof formSchema> = {
  emailOrPhone: '',
  countryCode: '1',
  phoneNumber: '',
};

// Helper functions for validation
export const isValidEmail = (email?: string): boolean => {
  return email ? z.string().email().safeParse(email).success : false;
};

export const isValidPhone = (
  countryCode?: string,
  phoneNumber?: string,
): boolean => {
  return !!(countryCode && phoneNumber);
};
