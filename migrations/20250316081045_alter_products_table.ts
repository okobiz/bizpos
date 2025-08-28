import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.dropUnique(["sku"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.unique("sku");
  });
}
