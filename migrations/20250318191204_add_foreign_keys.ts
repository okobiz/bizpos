import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // return knex.schema
  //   .table("orders", function (table) {
  //     table
  //       .foreign("customer_id")
  //       .references("customers.id")
  //       .onDelete("CASCADE");
  //     table.foreign("branch_id").references("branches.id").onDelete("CASCADE");
  //     table.string("exchange_for_orderId").nullable();
  //   })
  //   .table("order_items", function (table) {
  //     table.foreign("order_id").references("orders.id").onDelete("CASCADE");
  //     table.foreign("product_id").references("products.id").onDelete("CASCADE");
  //   })
  //   .table("sales", function (table) {
  //     table.foreign("order_id").references("orders.id").onDelete("CASCADE");
  //     table.foreign("branch_id").references("branches.id").onDelete("CASCADE");
  //     table
  //       .foreign("customer_id")
  //       .references("customers.id")
  //       .onDelete("CASCADE");
  //   })
  //   .table("stocks", function (table) {
  //     table.foreign("product_id").references("products.id").onDelete("CASCADE");
  //     table.foreign("branch_id").references("branches.id").onDelete("CASCADE");
  //   })
  //   .table("products", function (table) {
  //     table
  //       .foreign("category_id")
  //       .references("categories.id")
  //       .onDelete("SET NULL");
  //     table.foreign("brand_id").references("brands.id").onDelete("SET NULL");
  //     table.foreign("image_id").references("images.id").onDelete("SET NULL");
  //   })
  //   .table("challan_items", function (table) {
  //     table.foreign("challan_id").references("challans.id").onDelete("CASCADE");
  //     table.foreign("product_id").references("products.id").onDelete("CASCADE");
  //   })
  //   .table("challans", function (table) {
  //     table
  //       .foreign("from_branch_id")
  //       .references("branches.id")
  //       .onDelete("CASCADE");
  //     table
  //       .foreign("to_branch_id")
  //       .references("branches.id")
  //       .onDelete("CASCADE");
  //   });
}

export async function down(knex: Knex): Promise<void> {
  // return knex.schema
  //   .table("orders", function (table) {
  //     table.dropForeign("customer_id");
  //     table.dropForeign("branch_id");
  //     table.dropColumn("exchange_for_orderId");
  //   })
  //   .table("order_items", function (table) {
  //     table.dropForeign("order_id");
  //     table.dropForeign("product_id");
  //   })
  //   .table("sales", function (table) {
  //     table.dropForeign("order_id");
  //     table.dropForeign("branch_id");
  //     table.dropForeign("customer_id");
  //   })
  //   .table("stocks", function (table) {
  //     table.dropForeign("product_id");
  //     table.dropForeign("branch_id");
  //   })
  //   .table("products", function (table) {
  //     table.dropForeign("category_id");
  //     table.dropForeign("brand_id");
  //     table.dropForeign("image_id");
  //   })
  //   .table("challan_items", function (table) {
  //     table.dropForeign("challan_id");
  //     table.dropForeign("product_id");
  //   })
  //   .table("challans", function (table) {
  //     table.dropForeign("from_branch_id");
  //     table.dropForeign("to_branch_id");
  //   });
}
