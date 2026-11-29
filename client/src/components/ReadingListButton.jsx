import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListButton({ book }) {
  const { isInList, addBook, removeBook } = useReadingList();
  const inList = isInList(book.id);

  const toggle = () =>
    inList
      ? removeBook(book.id)
      : addBook({ id: book.id, title: book.title, author: book.author });

  return (
    <button type="button" className={inList ? 'btn btn-outline' : 'btn'} onClick={toggle}>
      {inList ? 'Remove from list' : 'Add to reading list'}
    </button>
  );
}