"use client";

import { useState, useRef } from "react";
import { TripHeader } from "@/components/layout/trip-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Camera,
  Link2,
  MapPin,
  MessageSquare,
  Heart,
  ImagePlus,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────
type PostType = "text" | "url" | "location" | "photo";

interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean; // whether current user has reacted
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  type: PostType;
  content: string;
  url?: string;
  location?: string;
  photoPlaceholder?: boolean;
  createdAt: string; // ISO datetime
  reactions: Reaction[];
}

// ── Constants ─────────────────────────────────────────────────────────
const REACTION_EMOJIS = ["👍", "❤️", "😂", "🔥", "🎉"];

const POST_TYPES: { type: PostType; label: string; icon: React.ElementType; desc: string }[] = [
  { type: "text", label: "テキスト", icon: MessageSquare, desc: "文章・感想" },
  { type: "photo", label: "写真", icon: Camera, desc: "画像を投稿" },
  { type: "url", label: "リンク", icon: Link2, desc: "URL共有" },
  { type: "location", label: "場所", icon: MapPin, desc: "スポット共有" },
];

const TYPE_ICON: Record<PostType, React.ElementType> = {
  text: MessageSquare,
  photo: Camera,
  url: Link2,
  location: MapPin,
};

const TYPE_LABEL: Record<PostType, string> = {
  text: "テキスト",
  photo: "写真",
  url: "リンク",
  location: "場所",
};

// ── Demo posts ────────────────────────────────────────────────────────
const INITIAL_POSTS: Post[] = [
  {
    id: "p4",
    author: "高橋",
    avatar: "👱",
    type: "location",
    content: "北海道大学ポプラ並木、最高すぎた🌳 次は紅葉の時期に来たいな",
    location: "北海道大学 ポプラ並木",
    createdAt: "2026-08-10T16:05:00",
    reactions: [
      { emoji: "🌿", count: 3, reacted: false },
      { emoji: "😍", count: 2, reacted: true },
    ],
  },
  {
    id: "p3",
    author: "佐藤",
    avatar: "🧔",
    type: "url",
    content: "明日行く小樽のおすすめルート見つけた！かなり参考になりそう",
    url: "https://visit-hokkaido.jp/spot/otaru",
    createdAt: "2026-08-10T15:20:00",
    reactions: [{ emoji: "👍", count: 2, reacted: false }],
  },
  {
    id: "p2",
    author: "鈴木",
    avatar: "👩",
    type: "photo",
    content: "スープカレー食べた！辛さ10倍にしたら口から火が出た🌶️ でも最高においしい",
    photoPlaceholder: true,
    createdAt: "2026-08-10T12:48:00",
    reactions: [
      { emoji: "🔥", count: 4, reacted: true },
      { emoji: "😂", count: 2, reacted: false },
    ],
  },
  {
    id: "p1",
    author: "田中",
    avatar: "🧑",
    type: "text",
    content: "新千歳空港に到着！天気サイコー☀️ いよいよ北海道旅行スタートだ〜！！",
    createdAt: "2026-08-10T10:32:00",
    reactions: [
      { emoji: "🎉", count: 3, reacted: false },
      { emoji: "😊", count: 2, reacted: false },
    ],
  },
];

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date("2026-08-10T17:00:00"); // demo "current time"
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "たった今";
  if (diffMin < 60) return `${diffMin}分前`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}時間前`;
  return d.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
}

// ── Post Card ─────────────────────────────────────────────────────────
function PostCard({
  post,
  onReact,
}: {
  post: Post;
  onReact: (postId: string, emoji: string) => void;
}) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const Icon = TYPE_ICON[post.type];

  return (
    <article className="border-b border-border px-4 py-4">
      {/* Author row */}
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-xl">
          {post.avatar}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-none">{post.author}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatTime(post.createdAt)}
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
          <Icon className="h-2.5 w-2.5" />
          {TYPE_LABEL[post.type]}
        </span>
      </div>

      {/* Content */}
      <p className="text-sm leading-relaxed">{post.content}</p>

      {/* Photo placeholder */}
      {post.type === "photo" && post.photoPlaceholder && (
        <div className="mt-3 flex h-44 items-center justify-center gap-2 rounded-xl border border-border bg-gradient-to-br from-primary/5 to-accent/10 text-muted-foreground">
          <Camera className="h-5 w-5 opacity-40" />
          <span className="text-xs opacity-60">
            写真プレビュー（Supabase Storage 連携後）
          </span>
        </div>
      )}

      {/* URL card */}
      {post.type === "url" && post.url && (
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
        >
          <Link2 className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
          <span className="flex-1 truncate">{post.url}</span>
        </a>
      )}

      {/* Location chip */}
      {post.type === "location" && post.location && (
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span>{post.location}</span>
        </div>
      )}

      {/* Reactions */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {post.reactions.map((r) => (
          <button
            key={r.emoji}
            onClick={() => onReact(post.id, r.emoji)}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-sm transition-colors",
              r.reacted
                ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                : "bg-muted text-muted-foreground hover:bg-primary/10"
            )}
          >
            {r.emoji}
            <span className="text-xs">{r.count}</span>
          </button>
        ))}

        {/* Add reaction */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker((v) => !v)}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
          >
            <Heart className="h-3.5 w-3.5" />
            <span>+</span>
          </button>
          {showEmojiPicker && (
            <div className="absolute bottom-full left-0 mb-1 flex gap-1 rounded-xl border border-border bg-popover p-2 shadow-lg z-10">
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onReact(post.id, emoji);
                    setShowEmojiPicker(false);
                  }}
                  className="rounded-lg p-1.5 text-base hover:bg-muted"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// ── Post Create Sheet ─────────────────────────────────────────────────
interface PostSheetProps {
  open: boolean;
  onClose: () => void;
  onPost: (post: Omit<Post, "id" | "createdAt" | "reactions">) => void;
}

function PostCreateSheet({ open, onClose, onPost }: PostSheetProps) {
  const [postType, setPostType] = useState<PostType>("text");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit() {
    if (!content.trim()) return;
    onPost({
      author: "田中", // ログイン中のユーザー（Supabase Auth 連携後に動的化）
      avatar: "🧑",
      type: postType,
      content: content.trim(),
      url: postType === "url" ? url.trim() : undefined,
      location: postType === "location" ? location.trim() : undefined,
      photoPlaceholder: postType === "photo" ? true : undefined,
    });
    setContent("");
    setUrl("");
    setLocation("");
    setPostType("text");
    onClose();
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="rounded-t-2xl px-4 pb-8 max-h-[85dvh] overflow-y-auto"
      >
        <SheetHeader className="px-0 pb-3 pt-1">
          <SheetTitle>投稿する</SheetTitle>
        </SheetHeader>

        <div className="space-y-4">
          {/* Type selector */}
          <div className="grid grid-cols-4 gap-2">
            {POST_TYPES.map(({ type, label, icon: Icon, desc }) => (
              <button
                key={type}
                onClick={() => setPostType(type)}
                disabled={type === "photo"} // placeholder until Storage is connected
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all disabled:opacity-40",
                  postType === type
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-muted-foreground/40"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            ))}
          </div>

          {postType === "photo" && (
            <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border py-6 text-muted-foreground">
              <ImagePlus className="h-8 w-8 opacity-30" />
              <p className="text-xs">
                写真投稿は Supabase Storage 連携後に有効になります
              </p>
            </div>
          )}

          {/* Content */}
          {postType !== "photo" && (
            <>
              <div className="space-y-1">
                <Label>
                  {postType === "text" && "メッセージ"}
                  {postType === "url" && "コメント"}
                  {postType === "location" && "コメント"}
                </Label>
                <Textarea
                  placeholder={
                    postType === "text"
                      ? "今どこ？何してる？感想など"
                      : postType === "url"
                      ? "このリンクについて一言"
                      : "この場所について一言"
                  }
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={3}
                  className="resize-none"
                  autoFocus
                />
              </div>

              {postType === "url" && (
                <div className="space-y-1">
                  <Label>URL *</Label>
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              )}

              {postType === "location" && (
                <div className="space-y-1">
                  <Label>場所名 *</Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
                    <Input
                      placeholder="例：函館山展望台"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <SheetFooter className="mt-4 px-0">
          <Button variant="outline" onClick={onClose} className="flex-1">
            キャンセル
          </Button>
          <Button
            className="flex-1 gap-1.5"
            onClick={handleSubmit}
            disabled={
              !content.trim() ||
              postType === "photo" ||
              (postType === "url" && !url.trim()) ||
              (postType === "location" && !location.trim())
            }
          >
            <Send className="h-3.5 w-3.5" />
            投稿する
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function TimelinePage() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const addPost = (post: Omit<Post, "id" | "createdAt" | "reactions">) => {
    const newPost: Post = {
      ...post,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      reactions: [],
    };
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleReact = (postId: string, emoji: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const existing = post.reactions.find((r) => r.emoji === emoji);
        if (existing) {
          return {
            ...post,
            reactions: post.reactions.map((r) =>
              r.emoji === emoji
                ? {
                    ...r,
                    reacted: !r.reacted,
                    count: r.reacted ? r.count - 1 : r.count + 1,
                  }
                : r
            ).filter((r) => r.count > 0),
          };
        }
        return {
          ...post,
          reactions: [...post.reactions, { emoji, count: 1, reacted: true }],
        };
      })
    );
  };

  return (
    <div className="flex flex-col">
      <TripHeader
        title="タイムライン"
        actions={
          <button
            onClick={() => setIsSheetOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" />
            投稿
          </button>
        }
      />

      {/* Stats bar */}
      <div className="border-b border-border bg-muted/30 px-4 py-2">
        <div className="mx-auto flex max-w-lg items-center justify-between text-xs text-muted-foreground">
          <span>{posts.length}件の投稿</span>
          <span>
            {posts.filter((p) => p.type === "photo").length}枚の写真 ·{" "}
            {posts.filter((p) => p.type === "location").length}か所のスポット
          </span>
        </div>
      </div>

      {/* Feed */}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center text-muted-foreground">
          <Camera className="h-12 w-12 opacity-20" />
          <p className="font-medium">まだ投稿がありません</p>
          <p className="text-sm">最初の投稿をしてみよう！</p>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-lg divide-y divide-border pb-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onReact={handleReact} />
          ))}
        </div>
      )}

      <PostCreateSheet
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onPost={addPost}
      />
    </div>
  );
}
