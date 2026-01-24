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
      title: "Brand Description",
      type: "array",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading 1", value: "h1" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
              { title: "Underline", value: "underline" },
              { title: "Code", value: "code" },
            ],
            annotations: [
              {
                title: "URL",
                name: "link",
                type: "object",
                fields: [
                  {
                    title: "URL",
                    name: "href",
                    type: "url",
                  },
                ],
              },
            ],
          },
        },
      ],
      description: "Rich text description of your brand with formatting support",
    },
    {
      name: "downtime",
      title: "Downtime / Coming Soon Settings",
      type: "object",
      fields: [
        {
          name: "isEnabled",
          title: "Enable Coming Soon Mode",
          type: "boolean",
          description: "Enable this to show the coming soon page instead of the website",
        },
        {
          name: "downtimeIcon",
          title: "Coming Soon Icon",
          type: "image",
          options: {
            hotspot: true,
          },
          description: "Icon to display on the coming soon page",
        },
        {
          name: "downtimeDescription",
          title: "Coming Soon Description",
          type: "array",
          of: [
            {
              type: "block",
              styles: [
                { title: "Normal", value: "normal" },
                { title: "Heading 1", value: "h1" },
                { title: "Heading 2", value: "h2" },
                { title: "Heading 3", value: "h3" },
                { title: "Quote", value: "blockquote" },
              ],
              marks: {
                decorators: [
                  { title: "Bold", value: "strong" },
                  { title: "Italic", value: "em" },
                  { title: "Underline", value: "underline" },
                ],
                annotations: [
                  {
                    title: "URL",
                    name: "link",
                    type: "object",
                    fields: [
                      {
                        title: "URL",
                        name: "href",
                        type: "url",
                      },
                    ],
                  },
                ],
              },
            },
          ],
          description: "Rich text description for the coming soon page",
        },
      ],
    },
  ],
}
