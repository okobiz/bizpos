"use server";

import {
  createCustomer,
  deleteCustomer,
  getCustomerById,
  updateCustomer,
} from "@/services/customer";
import { Customers } from "@/types/shared";
import { sanitizeNumber } from "@/utils/helpers";
import { revalidatePath } from "next/cache";

export async function createFormAction(values: any) {
  try {
    const data: Customers = {
      customer: values.customer,
      phone: values.phone,
      address: values.address,
      group_id: sanitizeNumber(values.groupId),
      membership_id: sanitizeNumber(values.membershipId),
    };
    await createCustomer(data);
    revalidatePath("/");
    return true;
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function updateFormAction(id: number, values: any) {
  try {
    // console.log(values, "values from customer action..........");

    

    const data: Customers = {
      customer: values.customer,
      phone: values.phone,
      address: values.address,
      group_id: sanitizeNumber(values.groupId),
      membership_id: sanitizeNumber(values.membershipId),
    };
    await updateCustomer(id, data);
    revalidatePath("/");
    // revalidatePath("/customers/customers-list");
    return true;
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function deleteCustomerAction(id: number) {
  const customer = await getCustomerById(id);
  // console.log(customer, " from update customer action");

  try {
    await deleteCustomer(id);
    revalidatePath("/");
    return true;
  } catch (error: any) {
    throw new Error(error.message);
  }
}
