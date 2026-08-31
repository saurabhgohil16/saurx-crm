import { z } from "zod";

export const ClientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional(),
  company: z.string().optional(),
  address: z.string().optional(),
  category: z.string().optional(),
  value: z.number().min(0, "Value cannot be negative"),
  status: z.string().min(1, "Status is required"),
  notes: z.string().optional(),
  serviceDate: z.string().optional().nullable(),
  referredBy: z.string().optional().nullable(),
  partsUsed: z.string().optional().nullable(),
});

export type ClientFormValues = z.infer<typeof ClientSchema>;

export const TaskSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  clientId: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof TaskSchema>;

export const InvoiceSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  dueDate: z.string().min(1, "Due date is required"),
  items: z
    .array(
      z.object({
        description: z.string().min(1, "Description is required"),
        quantity: z.number().min(1, "Qty must be at least 1"),
        rate: z.number().min(0, "Rate must be non-negative"),
      })
    )
    .min(1, "At least one item is required"),
});

export type InvoiceFormValues = z.infer<typeof InvoiceSchema>;
