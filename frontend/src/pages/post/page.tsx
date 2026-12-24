import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { FileQuestion, Pencil } from "lucide-react";

import { useAuth } from "../../hooks/use-auth";
import { formatDate } from "../../utils/format";
import { isNotFound } from "../../utils/errors";
import Avatar from "../../components/common/avatar";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import ActionBar from "../../components/post/action-bar";
import { postRepository } from "../../repositories/post";
import CommentSection from "../../components/comment/comment-section";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

import "./Prose.scss";
import "./PostPage.scss";

export default function Post() {
  const { user } = useAuth();
  const { slug = "" } = useParams();
  const comments = useRef<HTMLElement>(null);

  const {
    data: post,
    error,
    refetch,
  } = useQuery({ queryKey: ["post", slug], queryFn: () => postRepository.get(slug) });

  if (!post) {
    const missing = isNotFound(error);

    return (
      <>
        <AppBar back="/" title="Post" />
        {!error && <Spinner label="Loading the post" />}
        {error && !missing && <ErrorMessage error={error} onRetry={refetch} />}

        {missing && (
          <StateMessage
            icon={FileQuestion}
            title="Post Not Found"
            text="It may have been removed, or the link has a typing mistake."
          >
            <Link to="/explore" className="button button--primary">
              Explore Posts
            </Link>
          </StateMessage>
        )}
      </>
    );
  }

  const { author } = post;
  const isOwn = author.username === user?.username;
  const isPublished = post.status === "published";

  return (
    <>
      <title>{`${post.title} | Marginalia`}</title>

      <AppBar back="/" title={post.title} revealAfter={420}>
        {isOwn && (
          <Link to={`/write/${post.slug}`} className="icon-button" aria-label="Edit post">
            <Pencil aria-hidden="true" />
          </Link>
        )}
      </AppBar>

      <div className="post">
        <article className="post__article block">
          {post.cover && <img className="post__cover" src={post.cover} alt="" />}

          <header className="post__header">
            {!isPublished && <span className="post__draft">Draft, only visible to you</span>}

            {post.category && (
              <Link to={`/explore?category=${post.category.slug}`} className="post__category">
                {post.category.name}
              </Link>
            )}

            <h1>{post.title}</h1>
            {post.excerpt && <p>{post.excerpt}</p>}

            <Link to={`/authors/${author.username}`} className="post__author">
              <Avatar name={author.name} image={author.avatar} />
              <span>
                <strong>{author.name}</strong>
                <small>
                  {post.published_at && `${formatDate(post.published_at)}, `}
                  {post.reading_minutes} min read
                </small>
              </span>
            </Link>
          </header>

          <div className="prose" dangerouslySetInnerHTML={{ __html: post.body_html }} />

          {post.tags.length > 0 && (
            <div className="chips chips--wrap post__tags">
              {post.tags.map((tag) => (
                <Link key={tag.slug} to={`/explore?tag=${tag.slug}`} className="chip">
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </article>

        {isPublished && (
          <>
            <CommentSection key={post.slug} ref={comments} post={post} />
            <ActionBar
              post={post}
              onComment={() => comments.current?.scrollIntoView({ behavior: "smooth" })}
            />
          </>
        )}
      </div>
    </>
  );
}
