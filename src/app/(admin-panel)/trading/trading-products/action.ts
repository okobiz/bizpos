"use server";

import { logger } from "@/lib/winston";
import { revalidatePath } from "next/cache";
import db from "@/db/database";
import { TradingItem, TradingItems, TradingProducts } from "@/types/shared";

export async function createTradingProduct(
  itemList: TradingProducts[] | TradingItem[]
) {
  return await db.transaction(async (trx) => {
    try {
      for (const item of itemList) {
        const tradingProducts = {
          name: item.name,
          quantity: item.quantity,
          model: item.model,
          purchase_price: item.purchase_price,
          selling_price: item.selling_price,
          brand: item.brand,
          suppliar: item.suppliar,
        };

        const [productId] = await trx("trading_products").insert(
          tradingProducts
        );
        if (!productId) throw new Error("Failed to insert trading product");

        const [tradingProduct] = await trx("trading_products").where({
          id: productId,
        });
        logger.info(`Trading product created: ${tradingProduct.id}`);
      }

      // Revalidate Paths
      [
        "/dashboard",
        "/tradings/tradings-list",
        "/tradings/trading-products",
        "/tradings/create-tradings",
        "/sales/sales-list",
        "/sales/discounted-sales",
        "/customers/customers-list",
        "/customers/fraud-customers",
        "/customers/customers-data",
      ].forEach((path) => revalidatePath(path));

      return { success: true };
    } catch (error: any) {
      await trx.rollback(error); // Rollback all inserts on failure
      logger.error(`Transaction failed at step: ${error.message}`);
      return { success: false, message: error.message };
    }
  });
}
