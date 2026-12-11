import { Component, inject } from '@angular/core';
import { Book } from '../../models/book.model';
import { BookService } from '../../services/book.service';
import { BookForm } from '../book-form/book-form.component';
import { BookCard } from '../book-card/book-card.component';
import { BookSearch } from '../book-search/book-search.component';

@Component({
  imports: [BookForm, BookCard, BookSearch],
  selector: 'app-book-list',
  styleUrl: './book-list.component.css',
  templateUrl: './book-list.component.html',
})
export class BookList {
  private readonly bookService = inject(BookService);
  books: Book[] = [];
  editingBook: Book | null = null;
  bookToDelete: Book | null = null;
  search = '';
  sortBy: 'tytul' | 'dataWydania' = 'tytul';
  sortDir: 'asc' | 'desc' = 'asc';
  deleting = false;
  deleteError = '';
  status: 'loading' | 'ready' | 'error' = 'loading';

  constructor() { this.loadBooks(); }

  get filteredBooks(): Book[] {
    const query = this.search.trim().toLocaleLowerCase('pl');
    const dir = this.sortDir === 'asc' ? 1 : -1;
    return this.books
      .filter(book =>
        [book.tytul, book.autor.imie, book.autor.nazwisko, `${book.autor.imie} ${book.autor.nazwisko}`]
          .some(value => value.toLocaleLowerCase('pl').includes(query))
      )
      .sort((a, b) => this.sortBy === 'tytul'
        ? a.tytul.localeCompare(b.tytul, 'pl') * dir
        : (a.dataWydania.getTime() - b.dataWydania.getTime()) * dir);
  }

  onSaved(): void {
    this.editingBook = null;
    this.loadBooks();
  }

  confirmDelete(): void {
    if (!this.bookToDelete || this.deleting) return;
    const book = this.bookToDelete;
    this.deleting = true;
    this.deleteError = '';
    this.bookService.deleteBook(book.id).subscribe({
      next: () => {
        this.deleting = false;
        this.bookToDelete = null;
        if (this.editingBook?.id === book.id) this.editingBook = null;
        this.loadBooks();
      },
      error: () => {
        this.deleting = false;
        this.deleteError = 'Nie udało się usunąć książki. Spróbuj ponownie.';
      },
    });
  }

  loadBooks(): void {
    this.status = 'loading';
    this.bookService.getBooks().subscribe({
      next: books => { this.books = books; this.status = 'ready'; },
      error: () => { this.status = 'error'; },
    });
  }
}
