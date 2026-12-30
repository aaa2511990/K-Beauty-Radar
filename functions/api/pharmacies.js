import handler from "../../api/pharmacies.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 0);
