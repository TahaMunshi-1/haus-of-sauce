import { useGetPostsQuery } from "../../redux/services/apiSlice";

const Home = () => {
  const { data: posts, error, isLoading } = useGetPostsQuery();

  return (
    <main className="home-page">
      <section className="welcome-card">
        <p className="eyebrow">React + Vite boilerplate</p>
        <h1>Build something great.</h1>
        <p className="welcome-copy">
          A clean starting point with React, TypeScript, Tailwind CSS, Redux Toolkit,
          and React Router already configured.
        </p>
        <button className="primary-button" type="button">Get started</button>
      </section>

      <section className="posts-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Example data</p>
            <h2>Redux Toolkit Query</h2>
          </div>
          <span className="status-badge">Connected</span>
        </div>

        {isLoading && <p className="state-message">Loading posts...</p>}
        {error && <p className="state-message state-error">Unable to load posts.</p>}
        <div className="post-list">
          {posts?.slice(0, 5).map((post) => (
            <article className="post-row" key={post.id}>
              <span className="post-number">{String(post.id).padStart(2, "0")}</span>
              <div>
                <h3>{post.title}</h3>
                <p>{post.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Home;
