import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Book } from '../../models/book.model';
import { BookService } from '../../services/book.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-book-form',
  styleUrl: './book-form.component.css',
  templateUrl: './book-form.component.html',
})
export class BookForm {
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  private readonly fb = inject(FormBuilder);
  private readonly bookService = inject(BookService);
  readonly today = new Date().toLocaleDateString('en-CA');
  saving = false;
  error = '';
  editingBook: Book | null = null;

  readonly form = this.fb.nonNullable.group({
    tytul: ['', [Validators.required, Validators.pattern(/.*\S.*/), Validators.minLength(2), Validators.maxLength(150)]],
    imie: ['', [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(80)]],
    nazwisko: ['', [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(100)]],
    isbn: ['', [Validators.required, Validators.pattern(/^(?:\d{10}|\d{13})$/)]],
    gatunek: ['', [Validators.required]],
    liczbaStron: [null as number | null, [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)]],
    dataWydania: ['', [Validators.required, (control) => {
      const value = control.value as string;
      if (!value) return null;
      const date = new Date(`${value}T00:00:00`);
      return Number.isNaN(date.getTime()) || value > this.today ? { invalidDate: true } : null;
    }]],
  });

  @Input() set book(book: Book | null) {
    this.editingBook = book;
    this.error = '';
    if (!book) {
      this.form.reset();
      return;
    }
    const date = book.dataWydania;
    const dateValue = Number.isNaN(date.getTime()) ? '' : [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    this.form.reset({
      tytul: book.tytul, imie: book.autor.imie, nazwisko: book.autor.nazwisko,
      isbn: book.isbn, gatunek: book.gatunek, liczbaStron: book.liczbaStron,
      dataWydania: dateValue,
    });
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) return;
    const value = this.form.getRawValue();
    this.saving = true;
    this.error = '';
    const changes = {
      tytul: value.tytul.trim(),
      autor: { imie: value.imie.trim(), nazwisko: value.nazwisko.trim() },
      isbn: value.isbn,
      gatunek: value.gatunek,
      liczbaStron: value.liczbaStron!,
      dataWydania: new Date(`${value.dataWydania}T12:00:00`),
    };
    const request = this.editingBook
      ? this.bookService.updateBook(this.editingBook.id, changes)
      : this.bookService.addBook({ ...changes, tagi: [], egzemplarze: [] });
    request.subscribe({
      next: () => { this.saving = false; this.form.reset(); this.saved.emit(); },
      error: () => { this.saving = false; this.error = 'Nie udało się zapisać książki. Sprawdź, czy serwer API jest uruchomiony.'; },
    });
  }
}
