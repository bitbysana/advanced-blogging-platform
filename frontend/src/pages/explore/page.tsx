import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { History, Search, SearchX, X } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { plural } from "../../utils/format";
import type { PostSort } from "../../types/post";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import PostGrid from "../../components/post/post-grid";
import { useDebounced } from "../../hooks/use-debounced";
import { postRepository } from "../../repositories/post";
import Pagination from "../../components/common/pagination";
import { categoryRepository } from "../../repositories/category";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

import "./Explore.scss";

const RECENT_KEY = "recentSearches";
const RECENT_LIMIT = 6;

const SORTS: { value: PostSort; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "popular", label: "Most Liked" },
  { value: "discussed", label: "Most Discussed" },
];

const readRecent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
  } catch {
    return [];
  }
};

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const tag = params.get("tag") ?? "";
  const sort = params.get("sort") ?? "newest";
  const page = Number(params.get("page")) || 1;
  const browsing = !search && !category && !tag;

  const [text, setText] = useState(search);
  const [recent, setRecent] = useState(readRecent);
  const [lastSearch, setLastSearch] = useState(search);
  const settledText = useDebounced(text.trim());

  if (search !== lastSearch) {
    setLastSearch(search);
    if (search !== text.trim()) setText(search);
  }

  const update = (changes: Record<string, string>, replace = false) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("page");

        Object.entries(changes).forEach(([name, value]) => {
          if (value) next.set(name, value);
          else next.delete(name);
        });

        return next;
      },
      { replace },
    );
  };

  useEffect(() => {
    if (settledText === text.trim() && settledText !== search) {
      update({ q: settledText }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settledText]);

  const filters = {
    page,
    sort,
    tag: tag || undefined,
    search: search || undefined,
    category: category || undefined,
  };

  const posts = useQuery({
    queryKey: ["posts", filters],
    queryFn: () => postRepository.list(filters),
    placeholderData: keepPreviousData,
    enabled: !browsing,
  });

  const tags = useQuery({ queryKey: ["tags"], queryFn: categoryRepository.listTags });
  const categories = useQuery({ queryKey: ["categories"], queryFn: categoryRepository.list });

  const categoryName = categories.data?.find((item) => item.slug === category)?.name ?? category;
  const tagName = tags.data?.find((item) => item.slug === tag)?.name ?? tag;

  const saveRecent = (items: string[]) => {
    setRecent(items);
    localStorage.setItem(RECENT_KEY, JSON.stringify(items));
  };

  const remember = (value: string) => {
    if (value)
      saveRecent([value, ...recent.filter((item) => item !== value)].slice(0, RECENT_LIMIT));
  };

  const renderBrowse = () => (
    <>
      {recent.length > 0 && (
        <section className="explore__section">
          <header>
            <h2>Recent Searches</h2>
            <button type="button" className="text-button" onClick={() => saveRecent([])}>
              Clear All
            </button>
          </header>

          <div className="chips chips--wrap">
            {recent.map((item) => (
              <button key={item} type="button" className="chip" onClick={() => update({ q: item })}>
                <History aria-hidden="true" />
                {item}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="explore__section">
        <h2>Categories</h2>
        {categories.isPending && <Spinner label="Loading categories" />}
        {categories.isError && (
          <ErrorMessage error={categories.error} onRetry={categories.refetch} />
        )}

        <div className="explore__categories">
          {categories.data?.map(({ slug, name, description, post_count }) => (
            <button key={slug} type="button" onClick={() => update({ category: slug })}>
              <strong>{name}</strong>
              <span>{description}</span>
              <small>{plural(post_count ?? 0, "post")}</small>
            </button>
          ))}
        </div>
      </section>

      {Boolean(tags.data?.length) && (
        <section className="explore__section">
          <h2>Popular Tags</h2>

          <div className="chips chips--wrap">
            {tags.data?.map(({ slug, name }) => (
              <button
                key={slug}
                type="button"
                className="chip"
                onClick={() => update({ tag: slug })}
              >
                {name}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );

  const renderResults = () => {
    if (posts.isPending) return <Spinner label="Searching" />;
    if (posts.isError) return <ErrorMessage error={posts.error} onRetry={posts.refetch} />;

    if (!posts.data.results.length) {
      return (
        <div className="block">
          <StateMessage
            icon={SearchX}
            title="No Matching Posts"
            text="Try a shorter word, or remove one of the filters."
          />
        </div>
      );
    }

    return (
      <>
        <PostGrid posts={posts.data.results} busy={posts.isPlaceholderData} />

        <Pagination
          page={page}
          count={posts.data.count}
          onChange={(next) => update({ page: String(next) })}
        />
      </>
    );
  };

  return (
    <>
      <title>Explore | Marginalia</title>
      <AppBar expanded title="Explore" subtitle="Search every post, or wander by category" />

      <form
        role="search"
        className="search-field"
        onSubmit={(event) => {
          event.preventDefault();
          event.currentTarget.querySelector("input")?.blur();
          remember(text.trim());
          update({ q: text.trim() });
        }}
      >
        <Search aria-hidden="true" />
        <input
          type="search"
          value={text}
          maxLength={100}
          enterKeyHint="search"
          aria-label="Search posts"
          placeholder="Search posts"
          onChange={(event) => setText(event.target.value)}
          onBlur={() => remember(search)}
        />

        {text && (
          <button
            type="button"
            className="icon-button"
            aria-label="Clear search"
            onClick={() => {
              setText("");
              update({ q: "" });
            }}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </form>

      {!browsing && (
        <div className="explore__filters">
          {category && (
            <button type="button" className="chip" onClick={() => update({ category: "" })}>
              {categoryName}
              <X aria-hidden="true" />
              <span className="visually-hidden">Remove filter</span>
            </button>
          )}

          {tag && (
            <button type="button" className="chip" onClick={() => update({ tag: "" })}>
              #{tagName}
              <X aria-hidden="true" />
              <span className="visually-hidden">Remove filter</span>
            </button>
          )}

          <p role="status">{posts.data && plural(posts.data.count, "post")}</p>

          <select
            className="chip"
            value={sort}
            aria-label="Sort posts"
            onChange={(event) => update({ sort: event.target.value })}
          >
            {SORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}

      {browsing ? renderBrowse() : renderResults()}
    </>
  );
}
