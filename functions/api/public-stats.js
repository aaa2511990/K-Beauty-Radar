import handler from "../../api/public-stats.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 0);
