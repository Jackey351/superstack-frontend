import { z } from 'zod';

export const formSchema = z.object({
  code: z.string().min(6, {
    error: 'Code must be 6 characters long',
  }),
});

export const defaultValues: z.infer<typeof formSchema> = {
  code: '',
};
