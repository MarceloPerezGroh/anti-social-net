import type { PostWithDetails } from "@/hooks/usePost";
import { formatDate } from "@/lib/utils";
import { getAuthorDetails } from "@/lib/author";
import { AuthorLink } from "@/components/author-link";
import { Heart, MessageCircle, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useDeletePost } from "@/hooks/useDeletePost";
import { useLike } from "@/hooks/useLike";
import {
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardShell,
  CardSurface,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselCounter,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type PostDetailCardProps = {
  post: PostWithDetails;
  commentCount: number;
};

export default function PostDetailCard({
  post,
  commentCount,
}: PostDetailCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { deletePost, isDeleting } = useDeletePost();
  const { liked, likesCount, toggleLike } = useLike(post.id, post.likes);
  const isOwner = Boolean(user) && post.userId === user?.id;

  const handleDelete = async () => {
    const deleted = await deletePost(post.id);
    if (deleted) navigate("/home", { replace: true });
  };

  const { displayName, handle, initials } = getAuthorDetails(
    post.User?.nickName || post.author
  );
  const postImages = post.images?.length
    ? post.images
    : (post.PostImages ?? []);
  return (
    <CardShell className="w-full">
      <CardSurface className="gap-4 py-4 sm:py-5">
        <CardHeader className="items-center gap-2 px-4 sm:px-5">
          <AuthorLink
            userId={post.User?.id}
            className="flex min-w-0 items-center gap-3 sm:gap-3.5"
          >
            <Avatar size="lg" className="shrink-0">
              <AvatarImage src="" alt={displayName} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                {displayName}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {handle}
              </span>
            </div>
          </AuthorLink>
          <CardAction className="flex shrink-0 items-center gap-1">
            <small className="whitespace-nowrap text-xs text-muted-foreground">
              {formatDate(post.createdAt)}
            </small>
            {isOwner && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Eliminar publicación"
                disabled={isDeleting}
                className="size-7 text-muted-foreground hover:text-destructive"
                onClick={() => void handleDelete()}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </CardAction>
        </CardHeader>

        {postImages.length === 1 && (
          <div className="w-full overflow-hidden">
            <img
              src={postImages[0].url}
              alt={post.title || "Imagen del post"}
              className="max-h-72 w-full object-cover sm:max-h-96"
            />
          </div>
        )}

        {postImages.length > 1 && (
          <Carousel opts={{ loop: true }} className="w-full">
            <CarouselContent>
              {postImages.map((img, idx) => (
                <CarouselItem key={img.id ?? idx}>
                  <div className="w-full overflow-hidden">
                    <img
                      src={img.url}
                      alt={`${post.title || "Imagen del post"} ${idx + 1}`}
                      className="max-h-72 w-full object-cover sm:max-h-96"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-2 flex items-center justify-between px-4 sm:px-5">
              <CarouselCounter />
              <div className="flex items-center gap-1.5">
                <CarouselPrevious className="static translate-y-0 size-7" />
                <CarouselNext className="static translate-y-0 size-7" />
              </div>
            </div>
          </Carousel>
        )}

        <CardContent className="flex flex-col gap-3 px-4 sm:px-5">
          {post.title && (
            <h1 className="break-words font-heading text-lg font-semibold leading-snug text-foreground sm:text-xl">
              {post.title}
            </h1>
          )}
          <p className="break-words text-sm leading-relaxed text-foreground sm:text-base">
            {post.description}
          </p>
          {post.Tags && post.Tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {post.Tags.map((tag) => (
                <Badge key={tag.id} variant="secondary">
                  <span className="capitalize">{tag.name}</span>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </CardSurface>

      <CardFooter className="justify-start border-t-0 bg-transparent gap-1 px-2 pt-2 pb-1">
        <Button
          type="button"
          variant="ghost"
          aria-label={liked ? "Quitar me gusta" : "Dar me gusta"}
          aria-pressed={liked}
          className={
            liked
              ? "gap-2 text-red-500 hover:text-red-500"
              : "gap-2 text-muted-foreground hover:text-foreground"
          }
          onClick={() => void toggleLike()}
        >
          <Heart className="size-4" fill={liked ? "currentColor" : "none"} />
          <span>{likesCount}</span>
        </Button>
        <Button
          variant="ghost"
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <MessageCircle className="size-4" />
          <span>{commentCount}</span>
        </Button>
      </CardFooter>
    </CardShell>
  );
}
