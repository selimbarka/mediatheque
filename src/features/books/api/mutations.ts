import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook, createBook, returnBook } from "./books";
import { bookQueries } from "./queries";

type BorrowVariables = {
  bookId: string;
  userId: string;
};

export function useBorrowBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookId, userId }: BorrowVariables) => borrowBook(bookId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useReturnBook(userId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = bookQueries.borrowedBy(userId);
  return useMutation({
    mutationFn: (bookId: string) => returnBook(bookId),
    onMutate: async (bookId) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (books) => books?.filter((book) => book.id !== bookId));
      return { previous };
    },
    onError: (_error, _bookId, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
