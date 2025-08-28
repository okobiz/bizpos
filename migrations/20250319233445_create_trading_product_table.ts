import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
//   await knex.schema.createTable("trading_products", function (table) {
//     table.increments("id").primary().unique();
//     table.string("name").nullable();
//     table.string("model").nullable();
//     table.string("brand").nullable();
//     table.integer("quantity").nullable();
//     table.integer("purchase_price").nullable();
//     table.integer("selling_price").nullable();
//     table.string("suppliar").nullable();
//     table.timestamps(true, true);
//   });

//   await knex.schema.alterTable("trading_items", function (table) {
//     table.dropColumns(
//       "item",
//       "model",
//       "brand",
//       "quantity",
//       "purchase_price",
//       "selling_price",
//       "suppliar"
//     );
//     table
//       .integer("trading_product_id")
//       .unsigned()
//       .references("id")
//       .inTable("trading_products");
//     //   .onDelete("CASCADE");
//   });
}

export async function down(knex: Knex): Promise<void> {
//   await knex.schema.dropTableIfExists("trading_products");

//   await knex.schema.alterTable("trading_items", function (table) {
//     table.string("item").notNullable();
//     table.string("model").notNullable();
//     table.string("brand").notNullable();
//     table.integer("quantity").notNullable();
//     table.float("purchase_price").notNullable();
//     table.float("selling_price").notNullable();
//     table.string("suppliar").notNullable();
//     table.dropColumn("trading_product_id");
//   });
}
