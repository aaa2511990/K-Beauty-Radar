import handler from "../../api/event.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 4096);
