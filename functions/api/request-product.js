import handler from "../../api/request-product.js";
import { pages } from "../../lib/pages.js";

export const onRequest = pages(handler, 4096);
