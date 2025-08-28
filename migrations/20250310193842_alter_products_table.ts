import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.string("lc_number").nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.alterTable("products", function (table) {
    table.dropColumn("lc_number");
  });
}
