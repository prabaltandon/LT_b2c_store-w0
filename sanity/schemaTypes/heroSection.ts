import { defineField, defineType } from "sanity"

export const heroSectionType = defineType({
  name: "heroSection",
  title: "Hero Section",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
    }),
    defineField({
      name: "image",
      title: "Hero Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "fallbackImage",
      title: "Fallback Public Image Path",
      type: "string",
      description: "Path to image in /public folder",
    }),
    defineField({
      name: "ctaText",
      title: "Call-to-Action Text",
      type: "string",
    }),
    defineField({
      name: "ctaLink",
      title: "Call-to-Action Link",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "title",
      image: "image",
    },
    prepare({ title, image }) {
      return {
        title: title,
        media: image,
      }
    },
  },
})
