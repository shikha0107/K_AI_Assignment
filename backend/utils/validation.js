import { z } from 'zod';
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72)
});
export const loginSchema = registerSchema.pick({ email: true, password: true });
const date = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
export const taskSchema = z.object({ title: z.string().trim().min(1, 'Title is required').max(120), description: z.string().trim().max(1000).optional().default(''), priority: z.enum(['Low', 'Medium', 'High']), status: z.enum(['Pending', 'In Progress', 'Completed']), dueDate: date }).refine(v => new Date(v.dueDate) >= new Date(new Date().setHours(0,0,0,0)), { message: 'Due date cannot be in the past', path: ['dueDate'] });
export const validate = schema => (req, res, next) => { const result = schema.safeParse(req.body); if (!result.success) return res.status(422).json({ message: 'Validation failed', errors: result.error.flatten().fieldErrors }); req.body = result.data; next(); };
