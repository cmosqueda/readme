import { BookOpen, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { getAllBlogPosts, type BlogPost } from "../lib/content";
import { fadeInUp } from "../lib/motion";

const posts = getAllBlogPosts();

export default function BlogSection() {
  const reducedMotion = useReducedMotion();
  return (
    <section className="w-full justify-center">
      <div className="mx-auto w-full max-w-5xl">
        <div className="github-section-heading">
          <div className="github-section-icon"><BookOpen size={18} /></div>
          <div>
            <h2>Blogs &amp; articles</h2>
            <p>Working notes on product thinking, systems, testing, and the developer transition.</p>
          </div>
          <span className="orbital-section-tag">03 // FIELD_LOGS</span>
        </div>
        <div className="github-article-list">
          {posts.map((post, index) => (
            <BlogCard key={post.slug} post={post} logNumber={posts.length - index} reducedMotion={!!reducedMotion} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BlogCard({ post, logNumber, reducedMotion }: { post: BlogPost; logNumber: number; reducedMotion: boolean }) {
  return (
    <motion.div variants={fadeInUp} initial={reducedMotion ? false : "hidden"} whileInView="visible" viewport={{ once: true }}>
      <Link to={`/blogs/${post.slug}`} className="github-article-card group">
        <span className="orbital-log-badge hidden sm:inline-flex">
          LOG {String(logNumber).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1 max-md:flex max-md:flex-col-reverse">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] github-muted md:mb-1">
            <span className="github-badge">{post.category}</span>
            <span>·</span>
            <span>{post.readTime}</span>
            {post.date && <><span className="hidden md:inline">·</span><span className="hidden md:inline">{post.date}</span></>}
          </div>
          <h3>{post.title}</h3>
          <p className="hidden md:block">{post.summary}</p>
          <div className="mt-3 hidden flex-wrap gap-1.5 md:flex">
            {(post.tags || []).map((tag) => <span key={tag} className="github-topic">{tag}</span>)}
          </div>
        </div>
        <ChevronRight size={18} className="shrink-0 github-muted self-center transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </motion.div>
  );
}
