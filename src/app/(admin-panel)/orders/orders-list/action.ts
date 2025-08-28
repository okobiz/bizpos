"use server";

import { logger } from "@/lib/winston";
import { getOrderByIdWithItems, updateOrder } from "@/services/order";
import { Branches, Orders } from "@/types/shared";
import { OrderWithItem } from "../../pos/item-selector";
import { revalidatePath } from "next/cache";
import db from "@/db/database";

export async function orderDueAdjust(
  formData: FormData,
  order: Orders,
  branch?: Branches
) {
  try {
    const data = {
      amount: Number(formData.get("amount") || "0"),
    };

    if (data.amount <= Number(order.due_amount)) {
      const updatedData = {
        paid_amount: Number(order.paid_amount) + data.amount,
        due_amount: Number(order.due_amount) - data.amount,
      };

      if (order.id) {
        const result = await updateOrder(order.id, updatedData);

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

export async function returnOrder(
  formData: FormData,
  order: Orders,
  branch?: Branches
) {
  try {
    await db.transaction(async (trx) => {
      const comment = formData.get("comment") || "";
      const ordersId = order?.order_id;
      const branchId = branch?.id as number;

      const orderData: OrderWithItem[] | null = await getOrderByIdWithItems({
        where: { "orders.order_id": ordersId },
      });

      if (orderData) {
        for (const orderItem of orderData) {
          for (const item of orderItem.items) {
            if (!item.barcode) {
              continue;
            }

            const existingStock = await trx("stocks")
              .where({
                product_id: Number(item.productId),
                branch_id: branchId,
                barcode: item.barcode,
              })
              .first();

            if (existingStock) {
              await trx("stocks")
                .where({ id: existingStock.id })
                .update({ quantity: existingStock.quantity + item.quantity });
            } else {
              await trx("stocks").insert({
                product_id: Number(item.productId),
                branch_id: branchId,
                barcode: item.barcode,
                color_id: item.colorId ?? null,
                size_id: item.sizeId ?? null,
                quantity: item.quantity,
                cost: Number(item.cost),
                created_at: new Date(),
                updated_at: new Date(),
              });
            }
          }
        }
      }

      await trx("orders")
        .where({ order_id: ordersId })
        .update({ status: "RETURN", comment });

      revalidatePath("/");
    });
  } catch (error) {
    logger.error(`Error in returnOrder: ${error}`);
    throw error;
  }
}
