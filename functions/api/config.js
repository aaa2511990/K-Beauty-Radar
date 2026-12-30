import handler from "../../api/config.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 0);
