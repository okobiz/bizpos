"use server";

import { logger } from "@/lib/winston";
import { revalidatePath } from "next/cache";
import db from "@/db/database";
import { toUpperCaseWords } from "@/utils/helpers";
import {
  Branches,
  TradingItem,
  TradingItems,
  TradingProducts,
  Tradings,
} from "@/types/shared";
import { updateTradingByTradingId } from "@/services/trading";

export async function createBillDetails(
  formData: FormData,
  total: number,
  branch: Branches,
  itemList: TradingItem[],
  tradingId: string,
  deliveryCharge: number,
  discount: number,
  customBdtAmount: number,
  subtotal: number
) {
  return await db.transaction(async (trx) => {
    try {
      // Step 1: Insert Customer
      const customerData = {
        customer: formData.get("name") as string,
        phone: formData.get("phone") as string,
        address: toUpperCaseWords(String(formData.get("address"))),
      };
      const [customerId] = await trx("customers").insert(customerData);
      if (!customerId) throw new Error("Failed to insert customer");

      const [customer] = await trx("customers").where({ id: customerId });
      logger.info(`Customer created: ${customer.id}`);

      // Step 2: Insert Trading
      const tradingData: Tradings = {
        order_id: tradingId,
        total: total,
        customer_id: customer.id,
        branch_id: Number(branch.id),
      };
      const [tradingIdInserted] = await trx("tradings").insert(tradingData);
      if (!tradingIdInserted) throw new Error("Failed to insert trading");

      const [trading] = await trx("tradings").where({ id: tradingIdInserted });
      logger.info(`Trading created: ${trading.id}`);

      // Step 3: Insert Trading Products and Items
      for (const item of itemList) {
        const tradingItems = {
          tradingId: trading.id,
          trading_product_id: item.id,
        };

        const [itemId] = await trx("trading_items").insert(tradingItems);
        if (!itemId) throw new Error("Failed to insert trading item");

        const [tradingItem] = await trx("trading_items").where({ id: itemId });
        logger.info(`Trading items created ${tradingItem.id}`);
      }

      // Revalidate Paths
      ["/"].forEach((path) => revalidatePath(path));

      return { success: true, data: { tradingId: trading.id } };
    } catch (error: any) {
      await trx.rollback(error); // Rollback all inserts on failure
      logger.error(`Transaction failed at step: ${error.message}`);
      return { success: false, message: error.message };
    }
  });
}

export async function updatePaymentInfo(orderId: string, formData: FormData) {
  try {
    const paymentInfo = {
      paid_amount: Number(formData.get("advanceAmount") as string),
      due_amount: Number(formData.get("dueAmount") as string),
    };

    const result = await updateTradingByTradingId(orderId, paymentInfo);

    revalidatePath("/");
    if (result) {
      return { status: "success", data: result };
    }
  } catch (error) {
    logger.error(`Error in updatePaymentInfo: ${error}`);
    throw error;
  }
}
