import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema
    // .table("products_colors", function (table) {
    //   table.foreign("product_id").references("products.id");
    //   table.foreign("color_id").references("colors.id");
    // })
    // .table("products_sizes", function (table) {
    //   table.foreign("product_id").references("products.id");
    //   table.foreign("size_id").references("sizes.id");
    // })
    // .table("branches_users", function (table) {
    //   table.foreign("branch_id").references("branches.id");
    //   table.foreign("user_id").references("users.id");
    // })
    // .table("stock_histories", function (table) {
    //   table.foreign("product_id").references("products.id");
    // })
    // .table("accounts", function (table) {
    //   table.foreign("user_id").references("users.id");
    // })
    // .table("customers", function (table) {
    //   table.foreign("group_id").references("groups.id");
    //   table.foreign("membership_id").references("memberships.id");
    // });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema
    // .table("products_colors", function (table) {
    //   table.dropForeign("product_id");
    //   table.dropForeign("color_id");
    // })
    // .table("products_sizes", function (table) {
    //   table.dropForeign("product_id");
    //   table.dropForeign("size_id");
    // })
    // .table("branches_users", function (table) {
    //   table.dropForeign("branch_id");
    //   table.dropForeign("user_id");
    // })
    // .table("customers", function (table) {
    //   table.dropForeign("group_id");
    //   table.dropForeign("membership_id");
    // })
    // .table("accounts", function (table) {
    //   table.dropForeign("user_id");
    // })
    // .table("stock_histories", function (table) {
    //   table.dropForeign("product_id");
    // });
}
