"use server";

import { usePOSStore } from "@/hooks/store/use-pos-store";
import { logger } from "@/lib/winston";
import { revalidatePath } from "next/cache";
import { POSItem } from "./item-selector";
import { Branches, OrderItem, OrderItems, Orders } from "@/types/shared";
import { CustomerData } from "./exchange-form";
import db from "@/db/database";
import { toUpperCaseWords } from "@/utils/helpers";
import { updateOrderByOrderId } from "@/services/order";

export async function createBillDetails(
  formData: FormData,
  total: number,
  branch: Branches,
  itemList: POSItem[],
  orderId: string,
  deliveryCharge: number,
  discount: number,
  customBdtAmount: number,
  subtotal: number
) {
  await db.transaction(async (trx) => {
    try {
      const { calculateTotals } = usePOSStore.getState();

      calculateTotals();
      // setOrderId();

      // const { orderId } = usePOSStore.getState();
      // console.log(orderId, "orderid from pos action");

      if (total === 0) {
        throw new Error(
          "Total is 0. Ensure that the items are properly calculated."
        );
      }

      const customerData = {
        customer: formData.get("name") as string,
        phone: formData.get("phone") as string,
        address: toUpperCaseWords(String(formData.get("address"))),
      };

      const [insertResult] = await trx("customers").insert(customerData);
      const lastInsertId = insertResult;

      const [customer] = await trx("customers").where({ id: lastInsertId });
      logger.info(`Customer created: ${customer.id}`);

      const orderData: Orders = {
        order_id: orderId,
        total: total,
        customer_id: customer.id,
        branch_id: Number(branch.id),
        delivery_charge: Number(deliveryCharge),
        discount: Number(discount) + Number(customBdtAmount),
        sub_total: Number(subtotal),
      };

      const [insertOrderResult] = await trx("orders").insert(orderData);
      const lastInsertOrderId = insertOrderResult;

      const [order] = await trx("orders").where({ id: lastInsertOrderId });
      logger.info(`Order created: ${order.id}`);

      const orderItems: OrderItem[] = itemList.map((item: POSItem) => ({
        order_id: order.id,
        product_id: Number(item.productId),
        quantity: item.quantity,
        barcode: item.barcode,
        price: item.selling_price * item.quantity,
        cogs: Number(item.cost) * item.quantity,
        color_id: Number(item.colorId),
        size_id: Number(item.sizeId),
      }));

      const [insertedIds] = await trx("order_items").insert(orderItems);
      const lastInsertIds = insertedIds;

      const orderItem = await trx("order_items").where({
        id: lastInsertIds,
      });
      logger.info(`Items created ${orderItem}`);
      // ✅ Update Stocks Instead of Deleting Rows
      for (const item of itemList) {
        const stock = await trx("stocks")
          .where({
            product_id: item.productId,
            branch_id: Number(branch.id),
            barcode: item.barcode,
          })
          .first(); // Fetch the stock entry

        if (!stock || stock.quantity < item.quantity) {
          throw new Error(`Insufficient stock for barcode: ${item.barcode}`);
        }

        // Deduct sold quantity
        const newQuantity = stock.quantity - item.quantity;

        if (newQuantity > 0) {
          await trx("stocks").where({ id: stock.id }).update({
            quantity: newQuantity,
            updated_at: new Date(),
            sell_count: item.quantity,
          });
        } else {
          await trx("stocks").where({ id: stock.id }).delete();
        }
      }

      revalidatePath("/");

      return { customer, order };
    } catch (error: any) {
      await trx.rollback(error);
      logger.error(`Error in createBillDetails: ${error}`);
      throw error;
    }
  });
}

export async function exchangeBillDetails(
  formData: FormData,
  branch: Branches,
  orderId: string,
  newOrderId: string,
  deliveryCharge: number,
  addExchangeItemList: OrderItems[],
  returnItemList: OrderItems[],
  customerId: number,
  subtotal: number,
  total: number
) {
  await db.transaction(async (trx) => {
    try {
      const orderData: Orders = {
        order_id: newOrderId,
        total: total,
        customer_id: customerId,
        branch_id: Number(branch.id),
        delivery_charge: Number(deliveryCharge),
        discount: 0,
        sub_total: Number(subtotal),
        exchange_for_orderId: orderId,
      };

      const [insertOrderResult] = await trx("orders").insert(orderData);
      const lastInsertOrderId = insertOrderResult;

      const [order] = await trx("orders").where({ id: lastInsertOrderId });
      logger.info(`Order created: ${order.id}`);

      const orderItems: OrderItems[] = addExchangeItemList.map(
        (item: OrderItems) => ({
          order_id: order.id,
          product_id: Number(item.productId) || 0,
          quantity: item.quantity,
          barcode: item.barcode,
          price: (Number(item?.sellingPrice) || 0) * item.quantity,
          cogs: (Number(item?.cost) || 0) * item.quantity,
          color_id: Number(item.colorId),
          size_id: Number(item.sizeId),
        })
      );

      const [insertedIds] = await trx("order_items").insert(orderItems);
      const lastInsertIds = insertedIds;

      const orderItem = await trx("order_items").where({
        id: lastInsertIds,
      });
      logger.info(`Items created ${orderItem}`);
      // ✅ Update Stocks Instead of Deleting Rows
      for (const item of addExchangeItemList) {
        const stock = await trx("stocks")
          .where({
            product_id: item.productId,
            branch_id: Number(branch.id),
            barcode: item.barcode,
          })
          .first(); // Fetch the stock entry

        if (!stock || stock.quantity < item.quantity) {
          throw new Error(`Insufficient stock for barcode: ${item.barcode}`);
        }

        // Deduct sold quantity
        const newQuantity = stock.quantity - item.quantity;

        if (newQuantity > 0) {
          await trx("stocks").where({ id: stock.id }).update({
            quantity: newQuantity,
            updated_at: new Date(),
            sell_count: item.quantity,
          });
        } else {
          await trx("stocks").where({ id: stock.id }).delete();
        }
      }

      for (const item of returnItemList) {
        const stock = await trx("stocks")
          .where({
            product_id: item.productId,
            branch_id: Number(branch.id),
            barcode: item.barcode,
          })
          .first();

        if (stock) {
          await trx("stocks")
            .where({ id: stock.id })
            .update({
              quantity: stock.quantity + item.quantity,
              updated_at: new Date(),
            });
        } else {
          await trx("stocks").insert({
            product_id: item.productId,
            branch_id: Number(branch.id),
            barcode: item.barcode,
            quantity: item.quantity,
            updated_at: new Date(),
          });
        }
      }

      await trx("orders")
        .where({ order_id: orderId })
        .update({ status: "EXCHANGED", updated_at: new Date() });

      revalidatePath("/");

      return {
        success: true,
        // result: result,
        message: "Order Items exchanged successfully!",
      };
    } catch (error: any) {
      logger.error(`Error in createBillDetails: ${error.message}`);
      await trx.rollback(error);
      return { success: false, result: error, message: error.message };
    }
  });
}

export async function updatePaymentInfo(orderId: string, formData: FormData) {
  try {
    const paymentInfo = {
      payment_method: formData.get("paymentMethod") as string,
      paid_amount: Number(formData.get("advanceAmount") as string),
      due_amount: Number(formData.get("dueAmount") as string),
    };

    const result = await updateOrderByOrderId(orderId, paymentInfo);

    revalidatePath("/");
    if (result) {
      return { status: "success", data: result };
    }
  } catch (error) {
    logger.error(`Error in updatePaymentInfo: ${error}`);
    throw error;
  }
}
