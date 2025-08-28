import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // await knex.schema.alterTable("stocks", function (table) {
  //   table.integer("sell_count").defaultTo(0);
  // });

  // await knex.schema.alterTable("tradings", function (table) {
  //   table.float("paid_amount").defaultTo(0);
  //   table.float("due_amount").defaultTo(0);
  // });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("stocks", function (table) {
    table.dropColumn("sell_count");
  });

  await knex.schema.alterTable("tradings", function (table) {
    table.dropColumn("paid_amount");
    table.dropColumn("due_amount");
  });
}
