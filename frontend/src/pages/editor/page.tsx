import { Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/use-auth";
import { isNotFound } from "../../utils/errors";
import AppBar from "../../components/layout/app-bar";
import Spinner from "../../components/common/spinner";
import { postRepository } from "../../repositories/post";
import EditorForm from "../../components/editor/editor-form";
import StateMessage, { ErrorMessage } from "../../components/common/state-message";

export default function Editor() {
  const { user } = useAuth();
  const { slug = "" } = useParams();

  const {
    data: post,
    error,
    refetch,
  } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => postRepository.get(slug),
    enabled: slug !== "",
  });

  const isOwn = post?.author.username === user?.username;
  const unavailable = isNotFound(error) || (post && !isOwn);

  const renderContent = () => {
    if (!slug) return <EditorForm key="new" />;
    if (post && isOwn) return <EditorForm key={post.id} post={post} />;

    return (
      <>
        <AppBar back="/dashboard" title="Edit Post" />
        {!post && !error && <Spinner label="Loading the post" />}
        {error && !unavailable && <ErrorMessage error={error} onRetry={refetch} />}

        {unavailable && (
          <StateMessage
            icon={Lock}
            title="You Cannot Edit This"
            text="The post does not exist, or it belongs to somebody else."
          >
            <Link to="/dashboard" className="button button--primary">
              Go to Dashboard
            </Link>
          </StateMessage>
        )}
      </>
    );
  };

  return (
    <main>
      <title>{slug ? "Edit Post | Marginalia" : "New Post | Marginalia"}</title>
      {renderContent()}
    </main>
  );
}
