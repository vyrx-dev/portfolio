const isExternal = (href) => typeof href === "string" && /^(https?:)?\/\//.test(href);

export function blogMarkdown() {
  return () => {
    let imageIndex = 0;
    return {
      name: "blog-markdown",
      element: [
        {
          filter: ["img"],
          visit(node, ctx) {
            const eager = imageIndex === 0;
            imageIndex += 1;
            ctx.setProperty(node, "loading", eager ? "eager" : "lazy");
            ctx.setProperty(node, "decoding", "async");
            ctx.setProperty(node, "widths", [400, 800, 1200]);
            ctx.setProperty(
              node,
              "sizes",
              "(min-width: 768px) 720px, (min-width: 640px) calc(100vw - 3rem), calc(100vw - 2rem)",
            );
            if (eager) {
              ctx.setProperty(node, "fetchpriority", "high");
              const { frontmatter, localImagePaths } = ctx.data.astro;
              if (localImagePaths.has(node.properties.src)) {
                frontmatter.firstImageAlt = node.properties.alt;
              }
            }
          },
        },
        {
          filter: ["a"],
          visit(node, ctx) {
            if (!isExternal(node.properties?.href)) return;
            ctx.setProperty(node, "target", "_blank");
            ctx.setProperty(node, "rel", "noopener noreferrer");
          },
        },
      ],
    };
  };
}
