import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EllipsisVertical, Eye, FilePen, Pencil, Send, Trash2, Undo2 } from "lucide-react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useToast } from "../../hooks/use-toast";
import Sheet from "../../components/common/sheet";
import Button from "../../components/common/button";
import { getErrorMessage } from "../../utils/errors";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import { formatDate, plural } from "../../utils/format";
import { postRepository } from "../../repositories/post";
import type { Post, PostStatus } from "../../types/post";
import Segmented from "../../components/common/segmented";
import Pagination from "../../components/common/pagination";
import WriteButton from "../../components/layout/write-button";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

import "./Dashboard.scss";

const TABS: { value: PostStatus; label: string }[] = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

const EMPTY_TEXT: Record<PostStatus, string> = {
  published: "Posts appear here as soon as you publish them.",
  draft: "Start something and save it. Drafts stay private until you publish.",
};

export default function Dashboard() {
  const showToast = useToast();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const status: PostStatus = params.get("tab") === "draft" ? "draft" : "published";

  const [selected, setSelected] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState<Post | null>(null);

  const stats = useQuery({ queryKey: ["stats"], queryFn: postRepository.getStats });

  const posts = useQuery({
    queryKey: ["own-posts", status, page],
    queryFn: () => postRepository.listOwn(status, page),
    placeholderData: keepPreviousData,
  });

  const refresh = (slug: string) => {
    ["stats", "own-posts", "posts", "categories", "tags"].forEach((key) =>
      queryClient.invalidateQueries({ queryKey: [key] }),
    );
    queryClient.removeQueries({ queryKey: ["post", slug] });
  };

  const changeStatus = useMutation({
    mutationFn: (post: Post) =>
      postRepository.update(post.slug, {
        status: post.status === "draft" ? "published" : "draft",
      }),
    onSuccess: (post) => {
      refresh(post.slug);
      showToast(post.status === "published" ? "Post published" : "Moved to drafts");
    },
    onError: (error) => showToast(getErrorMessage(error)),
    onSettled: () => setSelected(null),
  });

  const remove = useMutation({
    mutationFn: (post: Post) => postRepository.remove(post.slug),
    onSuccess: (_, post) => {
      refresh(post.slug);
      showToast("Post deleted");
      if (posts.data?.results.length === 1) setParams({ tab: status });
    },
    onError: (error) => showToast(getErrorMessage(error)),
    onSettled: () => setDeleting(null),
  });

  const numbers = [
    ["Published", stats.data?.published],
    ["Drafts", stats.data?.drafts],
    ["Likes", stats.data?.likes],
    ["Comments", stats.data?.comments],
    ["Saves", stats.data?.saves],
  ] as const;

  const renderPosts = () => {
    if (posts.isPending) return <Spinner label="Loading your posts" />;
    if (posts.isError) return <ErrorMessage error={posts.error} onRetry={posts.refetch} />;

    if (!posts.data.results.length) {
      return (
        <StateMessage
          icon={FilePen}
          title={status === "draft" ? "No Drafts" : "Nothing Published Yet"}
          text={EMPTY_TEXT[status]}
        >
          <Link to="/write" className="button button--primary">
            Write a Post
          </Link>
        </StateMessage>
      );
    }

    return (
      <>
        <ul className="own-posts">
          {posts.data.results.map((post) => (
            <li key={post.id}>
              {post.cover ? (
                <img src={post.cover} alt="" loading="lazy" />
              ) : (
                <span className="own-posts__blank">
                  <FilePen aria-hidden="true" />
                </span>
              )}

              <div>
                <Link to={status === "draft" ? `/write/${post.slug}` : `/posts/${post.slug}`}>
                  {post.title}
                </Link>
                <p>
                  {status === "draft"
                    ? `Edited ${formatDate(post.updated_at)}`
                    : `${plural(post.like_count, "like")}, ${plural(post.comment_count, "comment")}`}
                </p>
              </div>

              <button
                type="button"
                className="icon-button"
                aria-label={`Options for ${post.title}`}
                onClick={() => setSelected(post)}
              >
                <EllipsisVertical aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        <p className="own-posts__total">{plural(posts.data.count, "post")}</p>
      </>
    );
  };

  return (
    <>
      <title>Dashboard | Marginalia</title>
      <AppBar expanded title="Dashboard" subtitle="Everything you have written" />

      <div className="dashboard">
        <dl className="dashboard__stats block">
          {numbers.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value ?? "..."}</dd>
            </div>
          ))}
        </dl>

        <section className="block">
          <Segmented
            label="Post status"
            value={status}
            options={TABS}
            onChange={(tab) => setParams({ tab })}
          />
          {renderPosts()}
        </section>
      </div>

      <Pagination
        page={page}
        count={posts.data?.count ?? 0}
        onChange={(next) => setParams({ tab: status, page: String(next) })}
      />

      <WriteButton />

      {selected && (
        <Sheet title={selected.title} onClose={() => setSelected(null)}>
          <div className="sheet-menu">
            <Link to={`/posts/${selected.slug}`}>
              <Eye aria-hidden="true" />
              View
            </Link>

            <Link to={`/write/${selected.slug}`}>
              <Pencil aria-hidden="true" />
              Edit
            </Link>

            <button
              type="button"
              disabled={changeStatus.isPending}
              onClick={() => changeStatus.mutate(selected)}
            >
              {selected.status === "draft" ? (
                <Send aria-hidden="true" />
              ) : (
                <Undo2 aria-hidden="true" />
              )}
              {selected.status === "draft" ? "Publish" : "Move to Drafts"}
            </button>

            <button
              type="button"
              onClick={() => {
                setDeleting(selected);
                setSelected(null);
              }}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          </div>
        </Sheet>
      )}

      {deleting && (
        <Sheet title="Delete This Post?" onClose={() => setDeleting(null)}>
          <p>
            “{deleting.title}” and all of its comments will be gone for good. Move it to drafts if
            you only want to hide it.
          </p>

          <div className="sheet-actions">
            <Button tone="neutral" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button tone="danger" busy={remove.isPending} onClick={() => remove.mutate(deleting)}>
              Delete
            </Button>
          </div>
        </Sheet>
      )}
    </>
  );
}
