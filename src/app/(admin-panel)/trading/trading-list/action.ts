"use server";

import { logger } from "@/lib/winston";
import { getTradingByIdWithItems, updateTrading } from "@/services/trading";
import { Branches, Tradings, TradingWithItem } from "@/types/shared";
import { revalidatePath } from "next/cache";
import db from "@/db/database";

export async function tradingDueAdjust(
  formData: FormData,
  trading: Tradings,
  branch?: Branches
) {
  try {
    const data = {
      amount: Number(formData.get("amount") || "0"),
    };

    if (data.amount <= Number(trading.due_amount)) {
      const updatedData = {
        paid_amount: Number(trading.paid_amount) + data.amount,
        due_amount: Number(trading.due_amount) - data.amount,
      };

      if (trading.id) {
        const result = await updateTrading(trading.id, updatedData);

        return {
          success: true,
          data: result,
          message: "Due adjusted successfully",
        };
      }
    } else {
      return {
        success: false,
        // data: result,
        message: "Given amount is larger than due amount",
      };
    }
  } catch (error) {
    logger.error(`Error in due adjustment: ${error}`);
    throw error;
  }
}
