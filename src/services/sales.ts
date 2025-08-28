import db from "@/db/database";
import { logger } from "../lib/winston";
import { SalesData, SalesSummary } from "@/types/shared";
import { OrderFilter } from "@/app/(admin-panel)/orders/orders-list/page";

export async function getSalesData(filters: OrderFilter): Promise<SalesData[]> {
  try {
    const { fromDate, toDate, search } = filters;

    return await db.transaction(async (trx) => {
      const query = trx("orders")
        .select(
          "orders.*",
          "branches.id as branchId",
          "branches.name as branchName",
          "customers.customer",
          "customers.phone",
          "customers.address"
        )
        .whereIn("orders.status", ["COMPLETED", "EXCHANGED"])
        .leftJoin("branches", "orders.branch_id", "branches.id")
        .leftJoin("customers", "orders.customer_id", "customers.id")
        .orderBy("date", "desc");

      // Apply filters if present
      if (search) {
        query.andWhere((builder) => {
          builder
            .where("customers.customer", "Like", `%${search}%`)
            .orWhere("customers.phone", "Like", `%${search}%`)
            .orWhere("orders.order_id", "Like", `%${search}%`);
        });
      }

      if (fromDate && toDate) {
        query.andWhereBetween("orders.date", [fromDate, toDate]);
      } else if (fromDate) {
        query.andWhere("orders.date", ">=", fromDate);
      } else if (toDate) {
        query.andWhere("orders.date", "<=", toDate);
      }

      // Fetch the sales data
      const salesData = await query;

      const formattedSales = await Promise.all(
        salesData.map(async (order) => {
          const orderItems = await trx("order_items")
            .where("order_items.order_id", order.id)
            .leftJoin("products", "order_items.product_id", "products.id")
            .select("order_items.*", "products.id as productId");

          const { COGS } = await calculateCOGSAndStock(orderItems, trx);

          return {
            date: order.date,
            branchId: order.branchId,
            branchName: order.branchName,
            order_id: order.order_id,
            customer: order.customer,
            phone: order.phone,
            address: order.address,
            total: order.total,
            sub_total: order.sub_total,
            vat: order.vat,
            paid_amount: order.paid_amount,
            due_amount: order.due_amount,
            discount: order.discount,
            delivery_charge: order.delivery_charge,
            cost_of_goods_sold: Math.round(COGS),
          };
        })
      );

      logger.info("Sales data fetched successfully");
      return formattedSales;
    });
  } catch (error) {
    console.error("Error in getSalesData:", error);
    throw error;
  }
}

async function calculateCOGSAndStock(
  orderItems: any[],
  trx: any
): Promise<{ COGS: number }> {
  const COGSPromises = orderItems.map(async (item) => {
    if (item.barcode) {
      // const [{ cost } = { cost: 0 }] = await trx("stocks").where(
      //   "stocks.barcode",
      //   item.barcode
      // );
      // return cost * item.quantity;
      return item.cogs;
    }
    return 0;
  });
  const COGSValues = await Promise.all(COGSPromises);

  const COGS = COGSValues.reduce((sum, cost) => sum + (cost || 0), 0);

  return { COGS };
}

export async function getTotalSalesSummary(): Promise<SalesSummary> {
  const result = await db("order_items")
    .select(
      db.raw("SUM(order_items.price) as total_sale"),
      db.raw("SUM(order_items.cogs) as total_cogs")
    )
    .first();

  return {
    totalCOGS: result?.total_cogs || 0,
    totalSale: result?.total_sale || 0,
  };
}
