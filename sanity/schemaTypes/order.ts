import { defineField, defineType } from "sanity"

export const orderType = defineType({
  name: "order",
  title: "Order",
  type: "document",
  fields: [
    defineField({
      name: "orderNumber",
      title: "Order Number",
      type: "string",
      validation: (rule) => rule.required(),
      description: "Unique order identifier (e.g., ORD-20240304-001)",
    }),
    defineField({
      name: "clerkId",
      title: "User Clerk ID",
      type: "string",
      validation: (rule) => rule.required(),
      description: "Reference to the user who placed the order",
    }),
    defineField({
      name: "status",
      title: "Order Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Payment Confirmed", value: "payment_confirmed" },
          { title: "Processing", value: "processing" },
          { title: "Shipped", value: "shipped" },
          { title: "Delivered", value: "delivered" },
          { title: "Cancelled", value: "cancelled" },
          { title: "Failed", value: "failed" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "items",
      title: "Order Items",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "productId",
              title: "Product ID",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "productName",
              title: "Product Name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "price",
              title: "Price per Unit",
              type: "number",
              validation: (rule) => rule.required().positive(),
            }),
            defineField({
              name: "quantity",
              title: "Quantity",
              type: "number",
              validation: (rule) => rule.required().positive(),
            }),
            defineField({
              name: "size",
              title: "Size",
              type: "string",
            }),
            defineField({
              name: "color",
              title: "Color",
              type: "string",
            }),
          ],
        },
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "totalAmount",
      title: "Total Amount",
      type: "number",
      validation: (rule) => rule.required().positive(),
      description: "Total order amount in INR",
    }),
    defineField({
      name: "shippingAddress",
      title: "Shipping Address",
      type: "object",
      fields: [
        defineField({
          name: "fullName",
          title: "Full Name",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "phone",
          title: "Phone Number",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "addressLine1",
          title: "Address Line 1",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "addressLine2",
          title: "Address Line 2",
          type: "string",
        }),
        defineField({
          name: "city",
          title: "City",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "state",
          title: "State",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "pincode",
          title: "Pincode",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "country",
          title: "Country",
          type: "string",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "payment",
      title: "Payment Information",
      type: "object",
      fields: [
        defineField({
          name: "gateway",
          title: "Payment Gateway",
          type: "string",
          options: {
            list: [
              { title: "Cashfree", value: "cashfree" },
            ],
          },
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "transactionId",
          title: "Transaction ID",
          type: "string",
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "paymentId",
          title: "Payment ID (from Cashfree)",
          type: "string",
        }),
        defineField({
          name: "orderId",
          title: "Order ID (from Cashfree)",
          type: "string",
        }),
        defineField({
          name: "status",
          title: "Payment Status",
          type: "string",
          options: {
            list: [
              { title: "Pending", value: "pending" },
              { title: "Success", value: "success" },
              { title: "Failed", value: "failed" },
              { title: "Cancelled", value: "cancelled" },
            ],
          },
        }),
        defineField({
          name: "paidAt",
          title: "Payment Date",
          type: "datetime",
        }),
      ],
    }),
    defineField({
      name: "shipping",
      title: "Shipping Information",
      type: "object",
      fields: [
        defineField({
          name: "shiprocketOrderId",
          title: "Shiprocket Order ID",
          type: "string",
          description: "Order ID from Shiprocket after shipment creation",
        }),
        defineField({
          name: "shiprocketShipmentId",
          title: "Shiprocket Shipment ID",
          type: "string",
        }),
        defineField({
          name: "trackingNumber",
          title: "Tracking Number",
          type: "string",
        }),
        defineField({
          name: "carrier",
          title: "Carrier/Courier",
          type: "string",
          description: "e.g., Delhivery, BlueDart, India Post",
        }),
        defineField({
          name: "carrierAwbNumber",
          title: "Carrier AWB Number",
          type: "string",
        }),
        defineField({
          name: "shippedAt",
          title: "Shipped Date",
          type: "datetime",
        }),
        defineField({
          name: "estimatedDelivery",
          title: "Estimated Delivery Date",
          type: "datetime",
        }),
        defineField({
          name: "deliveredAt",
          title: "Delivered Date",
          type: "datetime",
        }),
        defineField({
          name: "shippingStatus",
          title: "Shipping Status",
          type: "string",
          options: {
            list: [
              { title: "Pending", value: "pending" },
              { title: "Processing", value: "processing" },
              { title: "In Transit", value: "in_transit" },
              { title: "Out for Delivery", value: "out_for_delivery" },
              { title: "Delivered", value: "delivered" },
              { title: "Failed", value: "failed" },
              { title: "Returned", value: "returned" },
            ],
          },
        }),
      ],
    }),
    defineField({
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "updatedAt",
      title: "Updated At",
      type: "datetime",
    }),
  ],
  preview: {
    select: {
      title: "orderNumber",
      subtitle: "status",
    },
  },
})
