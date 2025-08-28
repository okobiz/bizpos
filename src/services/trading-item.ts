"use server";

import db from "@/db/database";
import { TradingItems } from "@/types/shared";

export async function createTradingItems(data: TradingItems[]) {
  const [insertedIds] = await db("trading_items").insert(data);
  const lastInsertId = insertedIds;

  const insertedTradingItems = await db("trading_items").where({
    id: lastInsertId,
  });
  return insertedTradingItems;
}

export async function updateTradingItems(data: TradingItems[]) {
  const updatedTradingItems = [];

  for (const item of data) {
    const { id, ...updateFields } = item; // Destructure the item to separate `id` from fields to update

    // Update each item by `id`
    await db("trading_items").where({ id }).update(updateFields);

    // Fetch the updated item to return in response
    const updatedItem = await db("trading_items").where({ id }).first();
    updatedTradingItems.push(updatedItem);
  }

  return updatedTradingItems; // Return the array of updated items
}
