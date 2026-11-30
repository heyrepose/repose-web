import { Button } from "./button";

type Props = {
  list: {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
  };
  label?: string;
};

/** Button under (or above) a paged list. Renders nothing on the last page. */
export function LoadMore({ list, label = "Load more" }: Props) {
  if (!list.hasNextPage) return null;
  return (
    <div className="flex justify-center py-2">
      <Button
        type="button"
        variant="outline"
        disabled={list.isFetchingNextPage}
        onClick={list.fetchNextPage}
      >
        {list.isFetchingNextPage ? "Loading…" : label}
      </Button>
    </div>
  );
}
