function compareDatesNewestFirst(left, right) {
  const leftTime = Date.parse(left ?? '');
  const rightTime = Date.parse(right ?? '');
  const hasLeftDate = Number.isFinite(leftTime);
  const hasRightDate = Number.isFinite(rightTime);

  if (!hasLeftDate) return hasRightDate ? 1 : 0;
  if (!hasRightDate) return -1;
  return rightTime - leftTime;
}

export function sortRequests(requests, mode) {
  const copy = [...requests];

  if (mode === 'date') {
    return copy.sort((a, b) => compareDatesNewestFirst(a.requestDate, b.requestDate));
  }

  return copy.sort((a, b) =>
    (a.bookTitle ?? '').localeCompare(b.bookTitle ?? ''),
  );
}

export function sortBooks(books, mode) {
  const copy = [...books];

  if (mode === 'date') {
    return copy.sort((a, b) => compareDatesNewestFirst(a.createdAt, b.createdAt));
  }

  return copy.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''));
}
