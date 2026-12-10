import { createBirrJSClient } from "@birrjs/core";
import type { birrjs } from "./birrjs";

export const birrjsClient = createBirrJSClient<typeof birrjs>();
