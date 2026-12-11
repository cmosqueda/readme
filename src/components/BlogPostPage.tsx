import { useLoaderData, useParams } from "react-router-dom";
import { getBlogBySlug, getBlogPosition } from "../lib/content";
import ReadingPage, { ReadingNotFound } from "./ReadingPage";

const back = { to: "/#blogs", title: "Back to writing" };

function blogLink(slug: string | null) {
  const post = getBlogBySlug(slug ?? undefined);
  return post ? { to: `/blogs/${post.slug}`, title: post.title } : undefined;
}

function displayDate(date: string) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.valueOf()) ? date : new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(parsed);
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const body = useLoaderData<string | null>();
  const post = getBlogBySlug(slug);
  if (!post) return <ReadingNotFound title="Article not found" back={back} />;

  const { previousSlug, nextSlug } = getBlogPosition(slug);
  return (
    <ReadingPage
      title={post.title}
      description={post.summary}
      path={`/blogs/${post.slug}`}
      back={back}
      byline={<>Christine Mosqueda{post.date && <> · <time dateTime={post.date}>{displayDate(post.date)}</time></>}{post.readTime && ` · ${post.readTime}`}</>}
      body={body}
      coverImage={post.coverImage}
      publishedTime={post.date}
      previous={blogLink(previousSlug)}
      next={blogLink(nextSlug)}
    />
  );
}
