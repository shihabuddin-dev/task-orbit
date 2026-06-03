import { z } from 'zod';

export const taskCreateSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  assignedTo: z.string().nullable().optional(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).default('TODO'),
  dueDate: z.string().nullable().optional().refine((v: string | null | undefined) => {
    if (!v) return true;
    const d = new Date(v);
    return !isNaN(d.getTime()) && d.getTime() > Date.now();
  }, 'Please select a valid deadline.'),
});

export type TaskCreate = z.infer<typeof taskCreateSchema>;
