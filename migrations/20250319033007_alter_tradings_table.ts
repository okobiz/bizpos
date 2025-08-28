import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // return knex.schema.alterTable("trading_items", function (table) {
  //   table.string("suppliar").nullable();
  // });
}

export async function down(knex: Knex): Promise<void> {
  // return knex.schema.alterTable("trading_items", function (table) {
  //   table.dropColumn("suppliar");
  // });
}
