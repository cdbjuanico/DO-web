import "dotenv/config";
import { randomUUID } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 5000;
const ordersFile = fileURLToPath(new URL("../data/orders.jsonl", import.meta.url));
const products = new Map([
  ["christmas-ham", { name: "Christmas Ham", requiresHamSize: true }],
  ["banana-bread", { name: "Homemade Banana Bread", requiresHamSize: false }],
]);
const hamSizes = new Set(["small", "medium", "large"]);
const receivingMethods = new Set(["pickup", "delivery"]);
const paymentMethods = new Set(["qr", "bank-transfer"]);
let orderWriteQueue = Promise.resolve();

if (!isVercel) {
  await mkdir(dirname(ordersFile), { recursive: true });
}

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.post("/api/orders", async (request, response) => {
  const body =
    request.body && typeof request.body === "object" && !Array.isArray(request.body)
      ? request.body
      : {};
  const fields = {};
  const customerName = readText(body.customerName);
  const phone = readText(body.phone);
  const email = readText(body.email);
  const notes = readText(body.notes);
  const productId = readText(body.productId);
  let quantity = Number(body.quantity);
  let normalizedHamSizes = null;
  const receivingMethod = readText(body.receivingMethod);
  const deliveryAddress = readText(body.deliveryAddress);
  const preferredDate = readText(body.preferredDate);
  const paymentMethod = readText(body.paymentMethod);
  const product = products.get(productId);

  if (!customerName || customerName.length > 100) {
    fields.customerName = "Enter your name (up to 100 characters).";
  }

  const phoneDigits = phone.replace(/\D/g, "").length;
  if (!/^[+()\d.\-\s]+$/.test(phone) || phoneDigits < 7 || phoneDigits > 15) {
    fields.phone = "Enter a valid phone number.";
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fields.email = "Enter a valid email address.";
  }

  if (notes.length > 2000) {
    fields.notes = "Notes must be 2,000 characters or fewer.";
  }

  if (!product) {
    fields.productId = "Choose a product from the catalogue.";
  }

  if (product?.requiresHamSize) {
    normalizedHamSizes = [];
    const seenSizes = new Set();
    const requestedSizes = Array.isArray(body.hamSizes) ? body.hamSizes : [];

    for (const requestedSize of requestedSizes) {
      const size = readText(requestedSize?.size);
      const sizeQuantity = Number(requestedSize?.quantity);

      if (
        !hamSizes.has(size) ||
        !Number.isInteger(sizeQuantity) ||
        sizeQuantity < 1 ||
        sizeQuantity > 100 ||
        seenSizes.has(size)
      ) {
        fields.hamSizes = "Enter a valid quantity for each selected ham size.";
        continue;
      }

      seenSizes.add(size);
      normalizedHamSizes.push({ size, quantity: sizeQuantity });
    }

    quantity = normalizedHamSizes.reduce((total, item) => total + item.quantity, 0);

    if (normalizedHamSizes.length === 0) {
      fields.hamSizes = "Choose at least one ham size and enter its quantity.";
    } else if (quantity > 100) {
      fields.hamSizes = "Combined ham quantities cannot exceed 100.";
    }
  } else if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    fields.quantity = "Quantity must be between 1 and 100.";
  }

  if (!receivingMethods.has(receivingMethod)) {
    fields.receivingMethod = "Choose pickup or delivery.";
  }

  if (receivingMethod === "delivery" && !deliveryAddress) {
    fields.deliveryAddress = "Enter the delivery address.";
  } else if (deliveryAddress.length > 500) {
    fields.deliveryAddress = "The delivery address must be 500 characters or fewer.";
  }

  if (!isValidCalendarDate(preferredDate)) {
    fields.preferredDate = "Choose a valid receiving date.";
  }

  if (!paymentMethods.has(paymentMethod)) {
    fields.paymentMethod = "Choose a mode of payment.";
  }

  if (Object.keys(fields).length > 0) {
    return response.status(400).json({
      error: "Please check the highlighted order details.",
      fields,
    });
  }

  const order = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    customerName,
    phone,
    email,
    notes: notes || null,
    productId,
    productName: product.name,
    quantity,
    hamSizes: product.requiresHamSize ? normalizedHamSizes : null,
    receivingMethod,
    deliveryAddress: receivingMethod === "delivery" ? deliveryAddress : null,
    preferredDate,
    paymentMethod,
  };

  try {
    const write = orderWriteQueue.then(() =>
      appendFile(ordersFile, `${JSON.stringify(order)}\n`, "utf8"),
    );
    orderWriteQueue = write.catch((error) => {
      console.error("Failed to save order:", error);
    });
    await write;
  } catch (error) {
    console.error("Failed to save order:", error);
    return response.status(500).json({
      error: "We couldn't save your order. Please try again later.",
    });
  }

  return response.status(201).json({ id: order.id });
});

export default app;

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});

function readText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
