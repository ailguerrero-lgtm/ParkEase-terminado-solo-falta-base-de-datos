import { z } from "zod";
import { plateSchema } from "./common.schema";

export const exitPreviewSchema = z.object({
  query: z.object({
    plate: plateSchema,
  }),
});

export const registerExitSchema = z.object({
  body: z.object({
    plate: plateSchema,
  }),
});
