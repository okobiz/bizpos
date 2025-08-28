import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // return knex.schema
  //   .alterTable("tradings", function (table) {
  //     table.integer("id").unsigned().notNullable().alter();
  //   })
  //   .table("trading_items", function (table) {
  //     table.foreign("tradingId").references("tradings.id");
  //   })
  //   .table("tradings", function (table) {
  //     table.foreign("customer_id").references("customers.id");
  //     table.foreign("branch_id").references("branches.id");
  //   });
}

export async function down(knex: Knex): Promise<void> {
  // return knex.schema
  //   .alterTable("trading_items", function (table) {
  //     table.bigInteger("tradingId").unsigned().alter();
  //   })
  //   .table("tradings", function (table) {
  //     table.dropForeign("customer_id");
  //     table.dropForeign("branch_id");
  //   })
  //   .table("trading_items", function (table) {
  //     table.dropForeign("tradingId");
  //   });
}
