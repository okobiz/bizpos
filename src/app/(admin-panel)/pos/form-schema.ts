import { z } from "zod";

export const billFormSchema = z.object({
  phone: z
    .string()
    // .length(11, {message: "Phone number must be 11 digits!"})
    .refine((v) => v.length === 0 || (v.length === 11 && !isNaN(Number(v))), {
      message: "Phone number must be 11 digits or empty",
    }),
  name: z.string().max(255).optional(),
  address: z.string().max(2000).optional(),
});
