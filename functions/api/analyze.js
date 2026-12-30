import handler from "../../api/analyze.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 65536);
