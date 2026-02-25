import { api } from "./client";
import type { MenuItem } from "../types";

export async function getMenu(): Promise<MenuItem[]> {
  const { data } = await api.get<MenuItem[]>("/menu");
  return data;
}

/** POST /menu/prices – current prices for given IDs (optional backend). Use for stale-price check. */
export interface MenuPriceItem {
  id: string;
  price: number;
}

export async function getMenuPrices(ids: string[]): Promise<MenuPriceItem[]> {
  const { data } = await api.post<MenuPriceItem[]>("/menu/prices", { ids });
  return data;
}
