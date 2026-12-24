import { Newspaper } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import Chips from "../../components/post/chips";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import PostGrid from "../../components/post/post-grid";
import { postRepository } from "../../repositories/post";
import Pagination from "../../components/common/pagination";
import WriteButton from "../../components/layout/write-button";
import { categoryRepository } from "../../repositories/category";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const category = params.get("category") ?? "";
  const filters = { page, category: category || undefined };

  const categories = useQuery({ queryKey: ["categories"], queryFn: categoryRepository.list });

  const posts = useQuery({
    queryKey: ["posts", filters],
    queryFn: () => postRepository.list(filters),
    placeholderData: keepPreviousData,
  });

  const chips = [
    { value: "", label: "All" },
    ...(categories.data ?? []).map(({ slug, name }) => ({ value: slug, label: name })),
  ];

  const goTo = (next: Record<string, string>) => {
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  };

  const renderPosts = () => {
    if (posts.isPending) return <Spinner label="Loading posts" />;
    if (posts.isError) return <ErrorMessage error={posts.error} onRetry={posts.refetch} />;

    if (!posts.data.results.length) {
      return (
        <div className="block">
          <StateMessage
            icon={Newspaper}
            title="Nothing Here Yet"
            text="Be the first to publish a post in this category."
          >
            <Link to="/write" className="button button--primary">
              Write a Post
            </Link>
          </StateMessage>
        </div>
      );
    }

    return (
      <>
        <PostGrid
          posts={posts.data.results}
          busy={posts.isPlaceholderData}
          featureFirst={page === 1 && !category}
        />

        <Pagination
          page={page}
          count={posts.data.count}
          onChange={(next) => goTo({ category, page: next > 1 ? String(next) : "" })}
        />
      </>
    );
  };

  return (
    <>
      <title>Marginalia</title>
      <AppBar expanded title="Marginalia" subtitle="Posts, and the conversations beside them" />

      <Chips
        label="Categories"
        value={category}
        chips={chips}
        onChange={(value) => goTo({ category: value })}
      />

      {renderPosts()}
      <WriteButton />
    </>
  );
}
