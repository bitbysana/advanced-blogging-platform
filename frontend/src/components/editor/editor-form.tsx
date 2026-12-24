import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";

import Toolbar from "./toolbar";
import TagInput from "./tag-input";
import Sheet from "../common/sheet";
import Field from "../common/field";
import Button from "../common/button";
import AppBar from "../layout/app-bar";
import Segmented from "../common/segmented";
import ImagePicker from "../common/image-picker";
import { useToast } from "../../hooks/use-toast";
import { applyFormat } from "../../utils/markdown";
import type { Format } from "../../utils/markdown";
import type { FieldErrors } from "../../types/common";
import { useDebounced } from "../../hooks/use-debounced";
import { postRepository } from "../../repositories/post";
import { categoryRepository } from "../../repositories/category";
import { getErrorMessage, getFieldErrors } from "../../utils/errors";
import type { PostDetail, PostRequest, PostStatus } from "../../types/post";

import "../../pages/post/Prose.scss";
import "./EditorForm.scss";

type Content = Omit<PostRequest, "status">;
type View = "write" | "preview";

const VIEWS: { value: View; label: string }[] = [
  { value: "write", label: "Write" },
  { value: "preview", label: "Preview" },
];

const toContent = (post?: PostDetail): Content => ({
  title: post?.title ?? "",
  excerpt: post?.excerpt ?? "",
  body: post?.body ?? "",
  category: post?.category?.slug ?? null,
  tags: post?.tags.map((tag) => tag.name) ?? [],
});

const readUnsaved = (key: string): Content | null => {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

export default function EditorForm({ post }: { post?: PostDetail }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const queryClient = useQueryClient();
  const storageKey = `editor:${post?.id ?? "new"}`;

  const textarea = useRef<HTMLTextAreaElement>(null);
  const savedSlug = useRef(post?.slug);

  const [unsaved] = useState(() => readUnsaved(storageKey));
  const [content, setContent] = useState<Content>(() => unsaved ?? toContent(post));
  const [dirty, setDirty] = useState(unsaved !== null);
  const [cover, setCover] = useState(post?.cover ?? null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<PostStatus | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [view, setView] = useState<View>("write");

  const published = post?.status === "published";
  const previewBody = useDebounced(content.body, 500);

  const categories = useQuery({ queryKey: ["categories"], queryFn: categoryRepository.list });

  const preview = useQuery({
    queryKey: ["preview", previewBody],
    queryFn: () => postRepository.preview(previewBody),
    placeholderData: keepPreviousData,
    enabled: previewBody.trim() !== "",
    gcTime: 0,
  });

  useEffect(() => {
    if (!dirty) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (changes: Partial<Content>) => {
    const next = { ...content, ...changes };

    setContent(next);
    setDirty(true);
    sessionStorage.setItem(storageKey, JSON.stringify(next));
  };

  const changeCover = (file: File | null) => {
    setCoverFile(file);
    setCover(file ? URL.createObjectURL(file) : null);
    setDirty(true);
  };

  const format = (kind: Format) => {
    const area = textarea.current;
    if (!area) return;

    const { value, selectionStart, selectionEnd } = area;
    const next = applyFormat({ text: value, start: selectionStart, end: selectionEnd }, kind);

    change({ body: next.text });
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(next.start, next.end);
    });
  };

  const leave = () => {
    sessionStorage.removeItem(storageKey);
    navigate("/dashboard");
  };

  const save = async (status: PostStatus) => {
    setLeaving(false);

    const missing: FieldErrors = {};
    if (!content.title.trim()) missing.title = "Give your post a title.";
    if (status === "published" && !content.body.trim()) {
      missing.body = "Write something before you publish.";
    }

    setErrors(missing);
    if (Object.keys(missing).length) {
      setView("write");
      return;
    }

    setSaving(status);

    try {
      const slug = savedSlug.current;
      const data = { ...content, status };
      let saved = await (slug ? postRepository.update(slug, data) : postRepository.create(data));

      savedSlug.current = saved.slug;

      if (coverFile) saved = await postRepository.uploadCover(saved.slug, coverFile);
      else if (!cover && saved.cover) saved = await postRepository.removeCover(saved.slug);

      sessionStorage.removeItem(storageKey);
      setDirty(false);
      setCoverFile(null);
      queryClient.setQueryData(["post", saved.slug], saved);
      ["stats", "own-posts", "posts", "saved", "tags", "categories"].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );

      if (status === "published") {
        showToast(published ? "Post updated" : "Post published");
        navigate(`/posts/${saved.slug}`, { replace: true });
      } else {
        showToast("Draft saved");
        navigate(`/write/${saved.slug}`, { replace: true });
      }
    } catch (error) {
      setErrors(getFieldErrors(error));
      showToast(getErrorMessage(error));
    } finally {
      setSaving(null);
    }
  };

  const actions = (
    <>
      {!published && (
        <Button
          tone="neutral"
          busy={saving === "draft"}
          disabled={saving !== null}
          onClick={() => save("draft")}
        >
          Save Draft
        </Button>
      )}

      <Button
        busy={saving === "published"}
        disabled={saving !== null}
        onClick={() => save("published")}
      >
        {published ? "Update" : "Publish"}
      </Button>
    </>
  );

  return (
    <div className="editor">
      <div className="editor__bar">
        <AppBar
          back="/dashboard"
          title={post ? "Edit Post" : "New Post"}
          onBack={dirty ? () => setLeaving(true) : undefined}
        />

        <div className="editor__actions editor__actions--top">{actions}</div>
      </div>

      {unsaved && dirty && (
        <p className="editor__restored">
          Your unsaved changes were restored.
          <button
            type="button"
            className="text-button"
            onClick={() => {
              sessionStorage.removeItem(storageKey);
              setContent(toContent(post));
              setDirty(false);
            }}
          >
            Discard Them
          </button>
        </p>
      )}

      <div className="editor__tabs">
        <Segmented label="Editor view" value={view} options={VIEWS} onChange={setView} />
      </div>

      <div className={`editor__columns editor__columns--${view}`}>
        <div className="editor__write">
          <section className="block editor__block">
            <Field
              label="Title"
              maxLength={140}
              value={content.title}
              error={errors.title}
              placeholder="What is it about?"
              onChange={(event) => change({ title: event.target.value })}
            />

            <div className={`field ${errors.body ? "field--error" : ""}`}>
              <label htmlFor="post-body">Story</label>
              <textarea
                ref={textarea}
                id="post-body"
                maxLength={60_000}
                className="editor__body"
                value={content.body}
                aria-invalid={Boolean(errors.body)}
                aria-describedby="post-body-message"
                placeholder="Write in plain text or Markdown"
                onChange={(event) => change({ body: event.target.value })}
              />
              <p id="post-body-message">
                {errors.body ?? "Markdown works here. The toolbar adds it for you."}
              </p>
            </div>
          </section>

          <section className="block editor__block">
            <h2>Details</h2>

            <div className="editor__cover">
              {cover && <img src={cover} alt="Cover preview" />}

              <div>
                <ImagePicker onPick={changeCover}>
                  {cover ? "Replace Cover" : "Add Cover Image"}
                </ImagePicker>

                {cover && (
                  <Button tone="neutral" onClick={() => changeCover(null)}>
                    Remove
                  </Button>
                )}
              </div>

              {errors.image && <p className="form-error">{errors.image}</p>}
            </div>

            <div className="field">
              <label htmlFor="post-category">Category</label>
              <select
                id="post-category"
                value={content.category ?? ""}
                onChange={(event) => change({ category: event.target.value || null })}
              >
                <option value="">No Category</option>
                {categories.data?.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <TagInput
              tags={content.tags}
              error={errors.tags}
              onChange={(tags) => change({ tags })}
            />

            <Field
              multiline
              maxLength={220}
              label="Short Summary"
              value={content.excerpt}
              error={errors.excerpt}
              hint="Optional. Without it, the first lines of your story are used."
              onChange={(event) => change({ excerpt: event.target.value })}
            />
          </section>
        </div>

        <section className="block editor__preview" aria-label="Preview">
          <h2>{content.title || "Untitled"}</h2>

          {content.body.trim() ? (
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: preview.data?.body_html ?? "" }}
            />
          ) : (
            <p className="editor__empty">Your story will appear here as readers will see it.</p>
          )}
        </section>
      </div>

      <div className="editor__bottom">
        <Toolbar onFormat={format} />
        <div className="editor__actions">{actions}</div>
      </div>

      {leaving && (
        <Sheet title="Leave Without Saving?" onClose={() => setLeaving(false)}>
          <p>You have changes that are not saved yet.</p>

          <div className="sheet-actions">
            <Button tone="neutral" onClick={leave}>
              Discard
            </Button>
            <Button onClick={() => save(published ? "published" : "draft")}>
              {published ? "Update Post" : "Save Draft"}
            </Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
