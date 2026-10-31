const COLLAPSE_AFTER_LINES = 40;

const element = (tagName, properties, children = []) => ({
  type: "element",
  tagName,
  properties,
  children,
});

const text = (value) => ({ type: "text", value });

const lineCount = (ctx, code) => {
  const content = ctx.textContent(code).replace(/\n+$/, "");
  return content ? content.split("\n").length : 0;
};

const isExternal = (href) => typeof href === "string" && /^(https?:)?\/\//.test(href);

export function blogMarkdown() {
  return () => {
    let imageIndex = 0;
    return {
      name: "blog-markdown",
      element: [
        {
          filter: ["pre"],
          visit(node, ctx) {
            const code = node.children?.find(
              (child) => child.type === "element" && child.tagName === "code",
            );
            if (!code) return;
            const collapsible = lineCount(ctx, code) > COLLAPSE_AFTER_LINES;
            const classes = ["blog-code"];
            if (collapsible) classes.push("is-collapsible", "is-collapsed");

            const shellChildren = [node];
            const outerChildren = [];

            if (collapsible) {
              shellChildren.push(
                element("button", { type: "button", className: ["code-expand-btn"] }, [
                  text("expand"),
                ]),
              );
              outerChildren.push(
                element("div", { className: ["code-collapse-row"] }, [
                  element("button", { type: "button", className: ["code-collapse-btn"] }, [
                    text("collapse"),
                  ]),
                ]),
              );
            }

            outerChildren.push(
              element(
                "button",
                {
                  type: "button",
                  className: ["code-copy-btn"],
                  "aria-label": "copy code",
                },
                [text("copy")],
              ),
            );

            return element("div", { className: classes }, [
              element("div", { className: ["code-shell"] }, shellChildren),
              ...outerChildren,
            ]);
          },
        },
        {
          filter: ["img"],
          visit(node, ctx) {
            const eager = imageIndex === 0;
            imageIndex += 1;
            ctx.setProperty(node, "loading", eager ? "eager" : "lazy");
            ctx.setProperty(node, "decoding", "async");
            ctx.setProperty(node, "widths", [400, 800, 1200]);
            ctx.setProperty(node, "sizes", "(min-width: 768px) 800px, calc(100vw - 2rem)");
            if (eager) ctx.setProperty(node, "fetchpriority", "high");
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
