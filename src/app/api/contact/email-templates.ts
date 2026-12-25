import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "@/data/config";

const templates = {
  notification: {
    read: () => readFile(join(process.cwd(), "src/app/api/contact/templates/notification.html"), "utf8"),
    title: "New collaboration request",
    preview: "A new message arrived through your portfolio contact form.",
  },
  confirmation: {
    read: () => readFile(join(process.cwd(), "src/app/api/contact/templates/confirmation.html"), "utf8"),
    title: "Thank you for reaching out",
    preview: "Your message has reached Nguyen Van Minh.",
  },
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fillTemplate(html: string, values: Record<string, string>) {
  return html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) => {
    if (!Object.hasOwn(values, name)) {
      throw new Error(`Missing email template value: ${name}`);
    }
    return escapeHtml(values[name]);
  });
}

export async function renderContactEmail(
  template: keyof typeof templates,
  values: Record<string, string>,
): Promise<string> {
  const { read, title, preview } = templates[template];
  const [layout, content] = await Promise.all([
    readFile(join(process.cwd(), "src/app/api/contact/templates/layout.html"), "utf8"),
    read(),
  ]);

  return fillTemplate(layout, { title, preview, portfolioUrl: config.site })
    .replace("<!-- email-content -->", () => fillTemplate(content, values));
}
