import { route } from "@/lib/api";
import { getProducts } from "@/lib/data";

export const GET = route(async () => Response.json(await getProducts()));
