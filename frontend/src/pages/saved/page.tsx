import { Bookmark } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";

import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import PostGrid from "../../components/post/post-grid";
import { postRepository } from "../../repositories/post";
import Pagination from "../../components/common/pagination";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

export default function Saved() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;

  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["saved", page],
    queryFn: () => postRepository.listSaved(page),
  });

  return (
    <>
      <title>Saved | Marginalia</title>
      <AppBar expanded title="Saved" subtitle="Posts you wanted to come back to" />

      {isPending && <Spinner label="Loading saved posts" />}
      {error && <ErrorMessage error={error} onRetry={refetch} />}

      {data?.count === 0 && (
        <div className="block">
          <StateMessage
            icon={Bookmark}
            title="Nothing Saved"
            text="Tap Save on a post and it will wait for you here."
          >
            <Link to="/" className="button button--primary">
              Find Something to Read
            </Link>
          </StateMessage>
        </div>
      )}

      {data && (
        <>
          <PostGrid posts={data.results} />
          <Pagination
            page={page}
            count={data.count}
            onChange={(next) => setParams({ page: String(next) })}
          />
        </>
      )}
    </>
  );
}
