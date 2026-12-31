import { z } from "zod";

export const profilePasswordChangeZodModel = z.object({
  oldPassword: z.string().trim().min(1),
  newPassword: z.string().trim().refine((value) => value.length >= 6, {
    message: "Password must be at least 6 characters long.",
  }),
  confirmNewPassword: z.string().trim().refine((value) => value.length >= 6, {
    message: "Password must be at least 6 characters long.",
  })
})

export type ProfilePasswordChangeModel = z.infer<typeof profilePasswordChangeZodModel>;
