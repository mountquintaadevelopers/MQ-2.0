/**
 * "On this page" - the post's H2s as links to their anchors (shown when a post has 3 or more H2s;
 * the anchors come from headingIds() in BlogBlocks.jsx). items = [{ id, text }].
 */
export function BlogToc({ items }) {
  return (
    <nav className="blog-toc" aria-labelledby="blog-toc-title">
      <p id="blog-toc-title" className="blog-toc-title">
        On this page
      </p>
      <ol className="blog-toc-list">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="blog-toc-link">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
