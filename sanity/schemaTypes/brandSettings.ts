export const brandSettingsType = {
  name: "brandSettings",
  title: "Brand Settings",
  type: "document",
  fields: [
    {
      name: "brandName",
      title: "Brand Name",
      type: "string",
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: "brandLogo",
      title: "Brand Logo",
      type: "image",
      options: {
        hotspot: true,
      },
      description: "Upload the brand logo/icon for the navbar",
    },
    {
      name: "brandDescription",
      title: "Brand Philosophy & Description",
      type: "array",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading 1", value: "h1" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
          ],
          lists: [{ title: "Bullet", value: "bullet" }],
        },
      ],
      description: "Rich text description of your brand philosophy and values",
    },
    {
      name: "philosophyImage",
      title: "Philosophy Section Image",
      type: "image",
      options: {
        hotspot: true,
      },
      description: "Image for the Our Philosophy section on the homepage",
    },
  ],
}
