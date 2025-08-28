import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // await knex.schema.createTable("tradings", function (table) {
  //   table.bigIncrements("id").primary();
  //   table.string("order_id").unique().notNullable();
  //   table.timestamp("date").defaultTo(knex.fn.now());
  //   table.float("total").notNullable();
  //   table
  //     .enu("status", ["COMPLETED", "EXCHANGED", "RETURN"])
  //     .defaultTo("COMPLETED");
  //   table
  //     .integer("customer_id")
  //     .unsigned()
  //     .references("id")
  //     .inTable("customers")
  //     .onDelete("CASCADE");
  //   table.timestamps(true, true);
  //   table
  //     .integer("branch_id")
  //     .unsigned()
  //     .references("id")
  //     .inTable("branches")
  //     .onDelete("CASCADE");
  // });

  // await knex.schema.createTable("trading_items", function (table) {
  //   table.bigIncrements("id").primary();
  //   table
  //     .integer("tradingId") // Fix: Should match `tradings.id`
  //     .unsigned()
  //     .references("id")
  //     .inTable("tradings")
  //     .onDelete("CASCADE");
  //   table.string("item").notNullable();
  //   table.string("model").notNullable();
  //   table.string("brand").notNullable();
  //   table.integer("quantity").notNullable();
  //   table.float("purchase_price").notNullable();
  //   table.float("selling_price").notNullable();
  //   table.timestamps(true, true);
  // });
}

export async function down(knex: Knex): Promise<void> {
  // await knex.schema.dropTableIfExists("trading_items");
  // await knex.schema.dropTableIfExists("tradings");
}
