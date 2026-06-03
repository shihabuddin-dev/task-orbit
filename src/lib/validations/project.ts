import { z } from 'zod';

export const projectCreateSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().min(10, 'Description should be at least 10 characters'),
  deadline: z.string().refine((v: string) => {
    const d = new Date(v);
    return !isNaN(d.getTime()) && d.getTime() > Date.now();
  }, 'Please select a valid deadline.'),
});

export type ProjectCreate = z.infer<typeof projectCreateSchema>;
