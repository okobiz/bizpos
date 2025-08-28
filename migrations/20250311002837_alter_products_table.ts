import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.string("name").nullable().alter();
    table.string("sku").nullable().alter();
    table.float("selling_price", 8, 2).nullable().alter();
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.string("name").notNullable().alter();
    table.string("sku").notNullable().alter();
    table.float("selling_price", 8, 2).notNullable().alter();
  });
}
