import React, { useEffect, useState } from 'react';
import { marked } from 'marked';

type Post = { id: string; slug: string; title: string; body_md: string; tags: string[]; published_at: string };

export default function PostsList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchPosts(); }, []);

  async function fetchPosts() {
    setLoading(true);
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (tag) q.set('tag', tag);
    const res = await fetch('/api/posts?' + q.toString());
    const body = await res.json();
    setPosts(body.data || []);
    setLoading(false);
  }

  return (
    <section>
      <h2>Resources</h2>
      <div style={{ marginBottom: 12 }}>
        <input placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
        <input placeholder="Tag" value={tag} onChange={e => setTag(e.target.value)} style={{ marginLeft: 8 }} />
        <button onClick={fetchPosts} style={{ marginLeft: 8 }}>Search</button>
      </div>
      {loading ? <div>Loading...</div> : (
        <div>
          {posts.map(p => (
            <article key={p.id} style={{ borderBottom: '1px solid #eee', padding: 12 }}>
              <h3>{p.title}</h3>
              <div dangerouslySetInnerHTML={{ __html: marked.parse(p.body_md.slice(0, 400)) }} />
              <div style={{ marginTop: 8 }}>
                {p.tags?.map(t => <span key={t} style={{ marginRight: 8, fontSize: 12, color: '#666' }}>#{t}</span>)}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
