import handler from "../../api/scan.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler);
