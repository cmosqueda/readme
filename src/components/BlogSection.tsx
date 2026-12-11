import { Link } from "react-router-dom";
import { getAllBlogPosts } from "../lib/content";

export default function BlogSection() {
  const posts = getAllBlogPosts();
  if (!posts.length) return null;

  return (
    <section className="editorial-section" id="blogs" tabIndex={-1} aria-labelledby="writing-heading">
      <h2 id="writing-heading">Writing</h2>
      <ul className="editorial-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <h3><Link to={`/blogs/${post.slug}`}>{post.title}</Link></h3>
            <p>{post.summary}</p>
            {post.readTime && <p className="editorial-meta">{post.readTime}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
