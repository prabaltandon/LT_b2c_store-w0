import { defineField, defineType } from "sanity"

export const productType = defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Product Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "price",
      title: "Price (in INR)",
      type: "number",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Tops", value: "tops" },
          { title: "Dresses", value: "dresses" },
          { title: "Bottoms", value: "bottoms" },
          { title: "Outerwear", value: "outerwear" },
          { title: "Knitwear", value: "knitwear" },
          { title: "Accessories", value: "accessories" },
          { title: "Essentials", value: "essentials" },
          { title: "Shirts", value: "shirts" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      title: "Product Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "images",
      title: "Product Images Gallery",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
        },
      ],
      description: "Upload multiple images for the product gallery",
    }),
    defineField({
      name: "fallbackImage",
      title: "Fallback Public Image Path",
      type: "string",
      description: "Path to image in /public folder (e.g., /plain-white-organic-tee-woman.jpg)",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
    }),
    defineField({
      name: "materials",
      title: "Materials",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "gender",
      title: "Gender",
      type: "string",
      options: {
        list: [
          { title: "Men", value: "men" },
          { title: "Women", value: "women" },
          { title: "Kids", value: "kids" },
          { title: "Unisex", value: "unisex" },
        ],
      },
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "sizeInventory",
      title: "Size Inventory",
      type: "array",
      of: [
        defineType({
          type: "object",
          fields: [
            defineField({
              name: "size",
              title: "Size",
              type: "string",
              options: {
                list: ["XS", "S", "M", "L", "XL", "XXL"],
              },
            }),
            defineField({
              name: "quantity",
              title: "Available Quantity",
              type: "number",
              initialValue: 0,
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "amazonLink",
      title: "Amazon Product Link",
      type: "url",
      validation: (rule) =>
        rule.uri({
          scheme: ["http", "https"],
        }),
      description: "Direct link to the product on Amazon",
    }),
  ],
  preview: {
    select: {
      title: "name",
      price: "price",
      image: "image",
    },
    prepare({ title, price, image }) {
      return {
        title: title,
        subtitle: `₹${price}`,
        media: image,
      }
    },
  },
})
