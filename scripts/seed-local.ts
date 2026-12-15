import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../packages/shared/src/database.types.ts";

const seedEmail = "test@example.com";
const seedPassword = "test1234";
const envFile = new URL("../.env.local", import.meta.url);

if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

function createSeedClient() {
  const url = new URL(process.env.SUPABASE_URL ?? "http://127.0.0.1:54321");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname)) {
    throw new Error("The seed script requires a loopback Supabase URL.");
  }
  if (!key) {
    throw new Error("Set the local SUPABASE_SERVICE_ROLE_KEY in the root .env.local.");
  }

  return createClient<Database>(url.origin, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, redirect: "error" }),
    },
  });
}

function requireData<T>(
  result: { data: T | null; error: { message: string } | null },
  action: string,
): T {
  if (result.error || result.data === null) {
    throw new Error(action + ": " + (result.error?.message ?? "No data returned"));
  }
  return result.data;
}

async function getSeedUser(client: SupabaseClient<Database>) {
  const result = await client.auth.admin.createUser({
    email: seedEmail,
    password: seedPassword,
    email_confirm: true,
  });

  if (!result.error && result.data.user) {
    return result.data.user.id;
  }
  if (!["email_exists", "user_already_exists"].includes(result.error?.code ?? "")) {
    throw new Error("Create local seed user: " + (result.error?.message ?? "No user returned"));
  }

  for (let page = 1; ; page += 1) {
    const listing = await client.auth.admin.listUsers({ page, perPage: 100 });
    if (listing.error) {
      throw new Error("Find local seed user: " + listing.error.message);
    }
    const { users, nextPage } = listing.data;
    const user = users.find(({ email }) => email === seedEmail);
    if (user) {
      return user.id;
    }
    if (!nextPage) {
      throw new Error("The local seed user already exists but could not be found.");
    }
  }
}

async function seedLocalDatabase() {
  const client = createSeedClient();
  const user_id = await getSeedUser(client);
  const [store] = requireData(
    await client.from("stores").upsert(
      { user_id, marketplace: "trendyol", seller_id: "demo-seller", display_name: "Demo Trendyol Store" },
      { onConflict: "user_id,marketplace,seller_id" },
    ).select("id"),
    "Seed store",
  );
  if (!store) {
    throw new Error("The seeded store was not returned.");
  }
  const store_id = store.id;

  const catalog = [
    { title: "Canvas Tote", cost: 42, price: 119.90 },
    { title: "Desk Organizer", cost: 64.50, price: 179.90 },
    { title: "Travel Mug", cost: 85, price: 249.90 },
    { title: "Pocket Notebook", cost: null, price: 79.90 },
    { title: "Gift Pouch", cost: null, price: 59.90 },
  ];

  const products = requireData(
    await client.from("products").upsert(
      catalog.map(({ title, cost }, index) => ({
        user_id,
        store_id,
        barcode: "DEMO-P-" + (index + 1),
        marketplace_product_id: "DEMO-PRODUCT-" + (index + 1),
        title,
        cost_price: cost,
        vat_rate: 20,
      })),
      { onConflict: "store_id,barcode" },
    ).select("id,barcode"),
    "Seed products",
  );
  const productIds = new Map(products.map(({ id, barcode }) => [barcode, id]));

  const now = new Date();
  const orders = Array.from({ length: 20 }, (_, index) => {
    const day = new Date(now);
    day.setUTCDate(day.getUTCDate() - index * 3);
    const productIndex = index % catalog.length;
    const quantity = index % 3 + 1;
    const unitPrice = catalog[productIndex].price;
    const discount = index % 4 === 0 ? 10 : 0;
    const totalPrice = Math.round(unitPrice * 100 * quantity - discount * 100) / 100;

    return {
      barcode: "DEMO-P-" + (productIndex + 1),
      lineId: "DEMO-LINE-" + (index + 1),
      quantity,
      unitPrice,
      discount,
      totalPrice,
      order: {
        user_id,
        store_id,
        marketplace_order_id: "DEMO-PACKAGE-" + (index + 1),
        order_number: "DEMO-ORDER-" + (index + 1),
        order_date: day.toISOString(),
        status: index < 2 ? "Created" : "Delivered",
        total_price: totalPrice,
        shipping_cost: 19.90,
      },
    };
  });

  const savedOrders = requireData(
    await client.from("orders").upsert(orders.map(({ order }) => order), {
      onConflict: "store_id,marketplace_order_id",
    }).select("id,marketplace_order_id"),
    "Seed orders",
  );
  const orderIds = new Map(savedOrders.map(({ id, marketplace_order_id }) => [marketplace_order_id, id]));

  const items = requireData(
    await client.from("order_items").upsert(
      orders.map(({ order, barcode, lineId, quantity, unitPrice, discount, totalPrice }) => {
        const orderId = orderIds.get(order.marketplace_order_id);
        const productId = productIds.get(barcode);
        if (!orderId || !productId) {
          throw new Error("A seeded order or product was not returned.");
        }

        return {
          user_id,
          store_id,
          order_id: orderId,
          product_id: productId,
          marketplace_order_item_id: lineId,
          barcode,
          quantity,
          unit_price: unitPrice,
          discount,
          commission_rate: 12,
          commission_amount: Math.round(totalPrice * 12) / 100,
        };
      }),
      { onConflict: "order_id,marketplace_order_item_id" },
    ).select("id,marketplace_order_item_id"),
    "Seed order items",
  );
  const itemIds = new Map(items.map(({ id, marketplace_order_item_id }) => [marketplace_order_item_id, id]));

  const demoReturns = [4, 11].map((lineNumber, index) => {
    const orderItemId = itemIds.get("DEMO-LINE-" + lineNumber);
    if (!orderItemId) {
      throw new Error("A seeded return's order item was not returned.");
    }
    return {
      user_id,
      store_id,
      order_item_id: orderItemId,
      marketplace_claim_id: "DEMO-CLAIM-" + (index + 1),
      quantity: 1,
      return_shipping_cost: 19.90,
      reason: index === 0 ? "Changed mind" : "Item arrived damaged",
    };
  });

  requireData(
    await client.from("returns").upsert(demoReturns, {
      onConflict: "store_id,marketplace_claim_id",
    }).select("id"),
    "Seed returns",
  );

  console.log("Seeded 1 store, 5 products, 20 orders, 20 order items, and 2 returns.");
}

seedLocalDatabase().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Local seed failed.");
  process.exitCode = 1;
});
