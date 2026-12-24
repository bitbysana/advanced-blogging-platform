import { useQuery } from "@tanstack/react-query";
import { PenLine, UserRoundX } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";

import { isNotFound } from "../../utils/errors";
import Avatar from "../../components/common/avatar";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import PostGrid from "../../components/post/post-grid";
import { formatDate, plural } from "../../utils/format";
import { postRepository } from "../../repositories/post";
import Pagination from "../../components/common/pagination";
import { authorRepository } from "../../repositories/author";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

import "./Author.scss";

export default function Author() {
  const { username = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const filters = { author: username, page };

  const author = useQuery({
    queryKey: ["author", username],
    queryFn: () => authorRepository.get(username),
  });

  const posts = useQuery({
    queryKey: ["posts", filters],
    queryFn: () => postRepository.list(filters),
  });

  if (author.isError) {
    return (
      <>
        <AppBar back="/" title="Author" />

        {isNotFound(author.error) ? (
          <StateMessage
            icon={UserRoundX}
            title="Author Not Found"
            text="There is nobody with this username."
          />
        ) : (
          <ErrorMessage error={author.error} onRetry={author.refetch} />
        )}
      </>
    );
  }

  if (author.isPending) {
    return (
      <>
        <AppBar back="/" title="Author" />
        <Spinner label="Loading the author" />
      </>
    );
  }

  const { name, avatar, bio, date_joined, post_count } = author.data;

  return (
    <>
      <title>{`${name} | Marginalia`}</title>
      <AppBar back="/" title={name} revealAfter={180} />

      <header className="author block">
        <Avatar name={name} image={avatar} size="large" />

        <div>
          <h1>{name}</h1>
          <p>
            @{username}, {plural(post_count, "post")}, joined {formatDate(date_joined)}
          </p>
          {bio && <p className="author__bio">{bio}</p>}
        </div>
      </header>

      {posts.isPending && <Spinner label="Loading posts" />}
      {posts.isError && <ErrorMessage error={posts.error} onRetry={posts.refetch} />}
      {posts.data && <PostGrid posts={posts.data.results} />}

      {posts.data?.count === 0 && (
        <StateMessage
          icon={PenLine}
          title="No Posts Yet"
          text="Nothing has been published so far."
        />
      )}

      {posts.data && (
        <Pagination
          page={page}
          count={posts.data.count}
          onChange={(next) => setParams({ page: String(next) })}
        />
      )}
    </>
  );
}
