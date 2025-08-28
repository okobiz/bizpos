"use server";

import db from "@/db/database";
import { logger } from "../lib/winston";
import {
  TradingItems,
  TradingProducts,
  Tradings,
  TradingWithItem,
} from "@/types/shared";

export async function getTradingProducts(): Promise<TradingProducts[]> {
  const query = db("trading_products")
    .select("trading_products.*")
    .orderBy("created_at", "desc");
  return await query;
}

export async function getTradingProductById(
  id: number
): Promise<TradingProducts[]> {
  const query = db("trading_products")
    .where({ id: id })
    .select("trading_products.*")
    .orderBy("created_at", "desc");
  return await query;
}
