import { defineField, defineType } from "sanity"

export const userType = defineType({
  name: "user",
  title: "User",
  type: "document",
  fields: [
    defineField({
      name: "clerkId",
      title: "Clerk ID",
      type: "string",
      description: "Unique identifier from Clerk",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: "firstName",
      title: "First Name",
      type: "string",
    }),
    defineField({
      name: "lastName",
      title: "Last Name",
      type: "string",
    }),
    defineField({
      name: "fullName",
      title: "Full Name",
      type: "string",
    }),
    defineField({
      name: "imageUrl",
      title: "Profile Image URL",
      type: "url",
    }),
    defineField({
      name: "phone",
      title: "Phone Number",
      type: "string",
    }),
    defineField({
      name: "addresses",
      title: "Addresses",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", title: "Label (Home/Office/Other)", type: "string" },
            { name: "street", title: "Street Address", type: "string" },
            { name: "city", title: "City", type: "string" },
            { name: "state", title: "State", type: "string" },
            { name: "postalCode", title: "Postal Code", type: "string" },
            { name: "country", title: "Country", type: "string" },
            { name: "isDefault", title: "Default Address", type: "boolean" },
          ],
        },
      ],
    }),
    defineField({
      name: "wishlist",
      title: "Wishlist",
      type: "array",
      of: [{ type: "string" }],
      description: "Array of product IDs in the user's wishlist",
    }),
    defineField({
      name: "savedCart",
      title: "Saved Cart",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "id", title: "Item ID", type: "string" },
            { name: "productId", title: "Product ID", type: "string" },
            { name: "productName", title: "Product Name", type: "string" },
            { name: "price", title: "Price", type: "number" },
            { name: "quantity", title: "Quantity", type: "number" },
            { name: "size", title: "Size", type: "string" },
            { name: "color", title: "Color", type: "string" },
            { name: "gender", title: "Gender", type: "string" },
            { name: "slug", title: "Product Slug", type: "string" },
            {
              name: "image",
              title: "Product Image",
              type: "object",
              fields: [
                {
                  name: "asset",
                  title: "Asset",
                  type: "object",
                  fields: [
                    { name: "url", title: "Image URL", type: "string" },
                  ],
                },
              ],
            },
          ],
        },
      ],
      description: "Array of cart items saved when user signs out",
    }),
    defineField({
      name: "createdAt",
      title: "Created At",
      type: "datetime",
    }),
    defineField({
      name: "updatedAt",
      title: "Updated At",
      type: "datetime",
    }),
  ],
  preview: {
    select: {
      title: "fullName",
      subtitle: "email",
    },
  },
})
