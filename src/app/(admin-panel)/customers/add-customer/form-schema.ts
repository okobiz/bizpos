import { z } from "zod";

export const customerFormSchema = z.object({
  customer: z.string().min(1, "Name is required").max(255),
  phone: z.string().optional(),
  address: z.string().optional(),
});
