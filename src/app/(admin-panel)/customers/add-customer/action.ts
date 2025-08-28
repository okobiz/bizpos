"use server";

import { filenameGenerator } from "@/utils/helpers";
import { processImage, saveImageBufferToFile } from "@/lib/sharp";
import { logger } from "@/lib/winston";
import { revalidatePath } from "next/cache";
import db from "@/db/database";
import { createCustomer } from "@/services/customer";

export async function createCustomerFormAction(formData: FormData) {
  try {
    const customerData = {
      customer: formData.get("customer") as string,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
    };

    const response = await createCustomer(customerData);

    if (response) {
      revalidatePath("/");

      return { success: true, message: "customer creation successful" };
    }
  } catch (error) {
    logger.error("Error creating customer:", error);
    throw new Error("Failed to create customer");
  }
}
