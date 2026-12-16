import matter from "gray-matter";
import { github, session } from "../../lib/studio-auth.js";
import { isReorderValidationError, reorderContent } from "../../lib/studio-reorder.js";

const owner = "rocketpuncher1000";
const repo = "rocketpuncher1000.github.io";
const directory = "src/content/projects";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const quote = (value) => JSON.stringify(String(value ?? ""));
const list = (values) => (Array.isArray(values) ? values : []).map((value) => `  - ${quote(value)}`).join("\n");
const details = (values) => (Array.isArray(values) ? values : []).map((detail) => `  - label: ${quote(detail.label)}\n    value: ${quote(detail.value)}`).join("\n");

function markdown(data, body) {
  const toolsList = list(data.tools);
  const toolsYaml = toolsList ? `tools:\n${toolsList}\n` : "tools: []\n";
  const workflowList = list(data.workflow);
  const workflowYaml = workflowList ? `workflow:\n${workflowList}\n` : "workflow: []\n";
  const detailsList = details(data.details);
  const detailsYaml = detailsList ? `details:\n${detailsList}\n` : "details: []\n";

  return `---\ntitle: ${quote(data.title)}\ncategory: ${quote(data.category)}\nrole: ${quote(data.role)}\nstatus: ${quote(data.status)}\ndescription: ${quote(data.description)}\n${toolsYaml}${workflowYaml}${detailsYaml}order: ${Number(data.order ?? 0)}\n${data.coverImage ? `coverImage: ${quote(data.coverImage)}\n` : ""}draft: ${data.draft === true}\n---\n\n${(body ?? "").trim()}\n`;
}

function decoded(item) {
  const raw = Buffer.from(item.content, "base64").toString("utf8");
  const parsed = matter(raw);
  return {
    slug: item.name.replace(/\.md$/, ""),
    ...parsed.data,
    tools: Array.isArray(parsed.data.tools) ? parsed.data.tools : [],
    workflow: Array.isArray(parsed.data.workflow) ? parsed.data.workflow : [],
    details: Array.isArray(parsed.data.details) ? parsed.data.details.filter(Boolean) : [],
    body: parsed.content.trim(),
    sha: item.sha,
  };
}

function validProject(slug, data, body) {
  const isDraft = data?.draft === true;
  if (isDraft) {
    return slugPattern.test(slug ?? "") && Boolean(data?.title);
  }
  return slugPattern.test(slug ?? "")
    && data?.title && data?.category && data?.role && data?.status && data?.description
    && Array.isArray(data.tools) && data.tools.length > 0
    && Array.isArray(data.workflow) && data.workflow.length > 0
    && Array.isArray(data.details) && data.details.length > 0
    && data.details.every((detail) => detail?.label && detail?.value)
    && Number.isInteger(Number(data.order)) && Number(data.order) >= 0
    && body?.trim();
}

export default async function handler(request, response) {
  const current = session(request);
  if (!current) return response.status(401).json({ error: "Sign in required." });

  try {
    if (request.method === "GET") {
      const slug = typeof request.query.slug === "string" ? request.query.slug : null;
      if (slug) return response.status(200).json(decoded(await github(`/repos/${owner}/${repo}/contents/${directory}/${slug}.md?ref=main`, current.token)));

      const files = await github(`/repos/${owner}/${repo}/contents/${directory}?ref=main`, current.token);
      const entries = await Promise.all(files.filter((file) => file.name.endsWith(".md")).map(async (file) => decoded(await github(`/repos/${owner}/${repo}/contents/${directory}/${file.name}?ref=main`, current.token))));
      return response.status(200).json(entries.sort((a, b) => Number(a.order) - Number(b.order)));
    }

    if (request.method === "PATCH") {
      const result = await reorderContent({
        directory,
        kind: "projects",
        slugs: request.body?.slugs,
        token: current.token,
        formatMarkdown: markdown,
      });
      return response.status(200).json(result);
    }

    const { slug, originalSlug, data, body, sha } = request.body ?? {};
    // Deletes carry only a file reference — never gate them on content validation.
    if (request.method === "DELETE") {
      if (!slugPattern.test(slug ?? "") || !sha) return response.status(400).json({ error: "Missing file reference for deletion." });
      await github(`/repos/${owner}/${repo}/contents/${directory}/${slug}.md`, current.token, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `studio: delete project ${slug}`, sha, branch: "main" }) });
      return response.status(204).end();
    }
    if (!validProject(slug, data, body) || (originalSlug !== undefined && !slugPattern.test(originalSlug ?? ""))) return response.status(400).json({ error: "Complete all project fields, add at least one detail, and use a lowercase kebab-case slug." });

    if (request.method === "PUT") {
      const renaming = Boolean(sha && originalSlug && originalSlug !== slug);
      const payload = {
        message: `studio: ${renaming ? "rename" : sha ? "update" : "publish"} project ${data.title}`,
        content: Buffer.from(markdown(data, body)).toString("base64"),
        branch: "main",
        ...(sha && !renaming ? { sha } : {}),
      };
      await github(`/repos/${owner}/${repo}/contents/${directory}/${slug}.md`, current.token, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (renaming) {
        try {
          await github(`/repos/${owner}/${repo}/contents/${directory}/${originalSlug}.md`, current.token, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: `studio: rename project ${originalSlug} to ${slug}`, sha, branch: "main" }) });
        } catch (cleanupError) { console.error("Studio projects rename cleanup failed", cleanupError); return response.status(200).json({ ok: true, warning: "Saved under the new slug, but the old file could not be removed. Delete it manually." }); }
      }
      return response.status(200).json({ ok: true });
    }

    return response.status(405).end();
  } catch (error) {
    if (isReorderValidationError(error)) return response.status(400).json({ error: error.message });
    console.error("Studio projects failed", error);
    return response.status(502).json({ error: "GitHub could not complete that request." });
  }
}
