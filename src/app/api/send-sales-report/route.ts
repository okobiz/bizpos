import { NextResponse } from "next/server";
import db from "@/db/database";
import nodemailer from "nodemailer";
import { getSalesData } from "@/services/sales";

export async function GET() {
  try {
    // Get today's sales data
    const today = new Date().toISOString().split("T")[0];

    const salesData = await getSalesData({
      fromDate: new Date(today),
    });

    const totalSales = salesData.reduce((sum, sale) => sum + sale.total, 0);
    const totalDue = salesData.reduce(
      (sum, sale) => sum + Number(sale.due_amount),
      0
    );
    const totalPaid = salesData.reduce(
      (sum, sale) => sum + Number(sale.paid_amount),
      0
    );
    const totalCOGS = salesData.reduce(
      (sum, sale) => sum + sale.cost_of_goods_sold,
      0
    );

    // Email HTML Content
    const emailContent = `
      <h2>Daily Sales Report - ${today}</h2>
      <p><strong>Total Sales:</strong> ৳ ${totalSales}</p>
      <table border="1" cellspacing="0" cellpadding="5">
        <tr>
          <th>Parameter</th>
          <th>Amount</th>
        </tr>
        <tr>
          <td>Total Sales</td>
          <td>৳${totalSales}</td>
        </tr>
        <tr>
          <td>Total Due Amount</td>
          <td>৳${totalDue}</td>
        </tr>
        <tr>
          <td>Total Paid Amount</td>
          <td>৳${totalPaid}</td>
        </tr>
        <tr>
          <td>Total COGS</td>
          <td>৳${totalCOGS}</td>
        </tr>
        <tr>
          <td>Profit</td>
          <td>৳${totalSales - totalCOGS}</td>
        </tr>
      </table>
    `;

    // Nodemailer transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: { rejectUnauthorized: false },
    });

    // Send Email
    await transporter.sendMail({
      to: process.env.ADMIN_EMAIL, // Admin Email
      from: process.env.EMAIL_USER,
      subject: `Daily Sales Report - ${today}`,
      html: emailContent,
    });

    return NextResponse.json(
      { message: "Daily sales report sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending sales report:", error);
    return NextResponse.json(
      { error: "Failed to send report" },
      { status: 500 }
    );
  }
}
