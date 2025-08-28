"use server";

import db from "@/db/database";
import { logger } from "../lib/winston";
import { TradingItems, Tradings, TradingWithItem } from "@/types/shared";

// Create a new trading
export async function createTrading(data: Tradings) {
  const [insertResult] = await db("tradings").insert(data);
  const lastInsertId = insertResult;

  const [trading] = await db("tradings").where({ id: lastInsertId });
  logger.info(`Trading created successfully: ${trading.id}`);
  return trading;
}

export async function getTradings(): Promise<Tradings[]> {
  // filters: TradingFilter & { page?: number; per_page?: number; branchId?: number }
  // const { search, status, fromDate, toDate, page = 1, per_page = 20 } = filters;
  // const offset = (page - 1) * per_page;

  const query = db("tradings")
    .leftJoin("customers", "tradings.customer_id", "customers.id")
    .select(
      "tradings.*",
      "customers.customer",
      "customers.phone",
      "customers.address"
    )
    // .where("tradings.branch_id", filters.branchId)
    .orderBy("date", "desc");
  // .limit(per_page)
  // .offset(offset);

  // if (search) {
  //   query.where(function () {
  //     this.where("customers.customer", "LIKE", `%${search}%`)
  //       .orWhere("customers.phone", "LIKE", `%${search}%`)
  //       .orWhere("tradings.tradingId", "LIKE", `%${search}%`);
  //   });
  // }

  // if (status) {
  //   if (status === "ALL") {
  //     query.whereIn("tradings.status", ["COMPLETED", "EXCHANGED"]);
  //   } else {
  //     query.andWhere("tradings.status", status);
  //   }
  // }

  // if (fromDate) {
  //   query.andWhere("tradings.date", ">=", fromDate);
  // }

  // if (toDate) {
  //   query.andWhere("tradings.date", "<=", toDate);
  // }

  return await query;
}

export async function getTradingsByCustomer(): Promise<Tradings[]> {
  // filters: TradingFilter
  // const { search, status, fromDate, toDate } = filters;

  const query = db("tradings")
    .leftJoin("customers", "tradings.customer_id", "customers.id")
    .select(
      "tradings.*",
      "customers.customer",
      "customers.phone",
      "customers.address"
    )
    .orderBy("date", "desc");
  // if (search) {
  //   query.where(function () {
  //     this.where("customers.customer", "LIKE", `%${search}%`)
  //       .orWhere("customers.phone", "LIKE", `%${search}%`)
  //       .orWhere("tradings.tradingId", "LIKE", `%${search}%`); // Adjust field names as necessary
  //   });
  // }

  // if (status) {
  //   query.andWhere("tradings.status", status);
  // }

  // if (fromDate) {
  //   query.andWhere("tradings.date", ">=", fromDate);
  // }

  // if (toDate) {
  //   query.andWhere("tradings.date", "<=", toDate);
  // }

  const tradings = await query;

  return tradings;
}

export async function getTradingByTradingId(
  tradingId: string
): Promise<Tradings> {
  const query = db("tradings")
    .leftJoin("customers", "tradings.customer_id", "customers.id")
    .select(
      "tradings.*",
      "customers.customer",
      "customers.phone",
      "customers.address"
    )
    .where("tradings.tradingId", tradingId)
    .orderBy("date", "desc")
    .first();

  const trading = await query;
  return trading;
}

export async function getTradingById(id: number): Promise<TradingItems | null> {
  const trading = await db("tradings").where({ id }).first(); // Adjust table name
  if (!trading) return null;

  const tradingItems = await db("trading_items").where({
    tradingId: trading.id,
  });
  return { ...trading, tradingItems };
}

// Get an trading by ID
export async function getTradingByIdWithItems(params: {
  where: { [key: string]: any };
}): Promise<TradingWithItem[] | null> {
  const tradingItemQuery = db("tradings")
    .leftJoin("trading_items", "tradings.id", "trading_items.tradingId")
    .leftJoin(
      "trading_products",
      "trading_items.trading_product_id",
      "trading_products.id"
    )
    .leftJoin("branches", "tradings.branch_id", "branches.id")
    .leftJoin("customers", "tradings.customer_id", "customers.id")
    .select(
      "trading_items.*",
      "tradings.*",
      "tradings.order_id as tradingId",
      "tradings.id as tradingsId",
      "trading_products.*",
      "trading_products.id as productId",
      "branches.id as branchId",
      "customers.customer",
      "customers.phone",
      "customers.address",
      "customers.id as customerId"
    )
    .where(params.where);

  const tradingItem = await tradingItemQuery;

  const trading = tradingItem.reduce((acc: any, item: any) => {
    if (!acc[item.tradingId]) {
      acc[item.tradingId] = {
        tradingId: item.tradingId, //8 digit order_id
        tradingsId: item.tradingsId, //id of the order (int)
        customer: item.customer,
        phone: item.phone,
        address: item.address,
        customerId: item.customerId,
        items: [],
      };
    }
    // Use a combination of unique fields to filter out duplicate items
    const isDuplicate = acc[item.tradingId].items.some(
      (i: any) => i.trading_product_id === item.trading_product_id //unique from trading_items
    );

    if (!isDuplicate) {
      acc[item.tradingId].items.push({
        id: item.id,
        productId: item.productId,
        name: item.name,
        model: item.model,
        brand: item.brand,
        selling_price: item.selling_price,
        quantity: item.quantity,
        purchase_price: item.purchase_price,
      });
    }

    return acc;
  }, {});

  return Object.values(trading);
}

export async function getTradingsWithItems(params: {
  where: { [key: string]: any };
}): Promise<TradingWithItem[] | null> {
  const tradingItemsQuery = db("tradings")
    .leftJoin("trading_items", "tradings.id", "trading_items.tradingId")
    .leftJoin("products", "trading_items.product_id", "products.id")
    .leftJoin("images", "products.image_id", "images.id")
    .leftJoin("products_colors", "products_colors.product_id", "products.id")
    .leftJoin("products_sizes", "products_sizes.product_id", "products.id")
    .leftJoin("stocks", "stocks.product_id", "products.id")
    .leftJoin("colors", "trading_items.color_id", "colors.id")
    .leftJoin("sizes", "trading_items.size_id", "sizes.id")
    .leftJoin("branches", "stocks.branch_id", "branches.id")
    .leftJoin("customers", "tradings.customer_id", "customers.id")
    .select(
      "trading_items.*",
      "tradings.*",
      "tradings.id as tradingsId",
      "tradings.tradingId as tradingId",
      "products.id as productId",
      "products.name as productName",
      "products.selling_price as sellingPrice",
      "colors.name as colorName",
      "colors.id as colorId",
      "sizes.name as sizeName",
      "sizes.id as sizeId",
      "images.url as productImageUrl",
      "stocks.cost",
      "branches.id as branchId",
      "customers.customer",
      "customers.phone",
      "customers.address",
      "customers.id as customerId"
    )
    .where(params.where)
    .orderBy("tradings.created_at", "desc");

  const tradingItems = await tradingItemsQuery;
  // Group trading items by tradingId
  const tradings = tradingItems.reduce((acc: any, item: any) => {
    if (!acc[item.tradingId]) {
      acc[item.tradingId] = {
        tradingId: item.tradingId,
        tradingsId: item.tradingsId,
        total: item.total,
        sub_total: item.sub_total,
        discount: item.discount,
        vat: item.vat,
        paid_amount: item.paid_amount,
        due_amount: item.due_amount,
        customer: item.customer,
        phone: item.phone,
        address: item.address,
        customerId: item.customerId,
        delivery_charge: item.delivery_charge,
        payment_method: item.payment_method,
        items: [],
      };
    }
    // Use a combination of unique fields to filter out duplicate items
    const isDuplicate = acc[item.tradingId].items.some(
      (i: any) => i.barcode === item.barcode
    );

    if (!isDuplicate) {
      acc[item.tradingId].items.push({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        sellingPrice: item.sellingPrice,
        colorName: item.colorName,
        sizeName: item.sizeName,
        barcode: item.barcode,
        quantity: item.quantity,
        colorId: item.colorId,
        sizeId: item.sizeId,
        productImageUrl: item.productImageUrl,
        cost: item.cost,
      });
    }

    return acc;
  }, {});

  return Object.values(tradings);
}

// Update trading status
export async function updateTradingStatus(
  id: number,
  status: "COMPLETED" | "EXCHANGED" | "RETURN"
) {
  const trading = await db("tradings").where({ id }).update({ status });

  // const [trading] = await db("tradings").where({ insertResult });
  // logger.info(`Trading status updated: ${trading.id} - ${status}`);
  return trading;
}

export async function updateTrading(
  id: number,
  data: Partial<Tradings>,
  itemsData: TradingItems[] = []
) {
  // Update trading details
  await db("tradings").where({ id }).update(data);
  const [updatedTrading] = await db("tradings").where({ id });

  logger.info(`Trading updated: ${updatedTrading.id}`);

  // Update trading items if provided
  if (itemsData.length > 0) {
    for (const item of itemsData) {
      const { id: itemId, ...updateFields } = item;

      // Check if the item has an ID, update if it does, otherwise insert as new item
      if (itemId) {
        const existingItem = await db("trading_items")
          .where({ id: itemId, tradingId: id })
          .first();

        if (existingItem) {
          await db("trading_items")
            .where({ id: itemId, tradingId: id })
            .update(updateFields);
          logger.info(`Trading item updated: ${itemId}`);
        } else {
          logger.warn(`Trading item with id ${itemId} not found for update.`);
        }
      } else {
        // Insert a new item if itemId is undefined
        await db("trading_items").insert({ ...item, tradingId: id });
        logger.info(`New trading item created:`);
      }
    }
  }

  // Retrieve the updated trading with its items to return
  const updatedTradingWithItems = await getTradingById(id);
  return updatedTradingWithItems;
}

// export async function updateTradingByTradingId(
//   tradingId: string,
//   data: Partial<Tradings>
// ) {
//   // Update trading details
//   const insertedId = await db("tradings")
//     .where({ order_id: tradingId })
//     .update(data);
//   // const [insertedId] = await db("tradings").where({
//   //   order_id: tradingId,
//   // });
//   const lastInserted = insertedId;
//   const [updatedTrading] = await db("tradings")
//     .where({ id: lastInserted })
//     .first();

//   logger.info(`Trading updated: ${updatedTrading.id}`);

//   // Retrieve the updated trading with its items to return
//   const updatedTradingWithItems = await getTradingById(updatedTrading.id);
//   return updatedTradingWithItems;
// }
export async function updateTradingByTradingId(
  tradingId: string,
  data: Partial<Tradings>
) {
  // Update trading details
  await db("tradings").where({ order_id: tradingId }).update(data);

  // Retrieve the updated trading
  const updatedTrading = await db("tradings")
    .where({ order_id: tradingId })
    .first();

  if (!updatedTrading) {
    throw new Error(`Trading with order_id ${tradingId} not found`);
  }

  logger.info(`Trading updated: ${updatedTrading.id}`);

  // Retrieve the updated trading with its items to return
  const updatedTradingWithItems = await getTradingById(updatedTrading.id);
  return updatedTradingWithItems;
}
