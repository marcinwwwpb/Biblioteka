import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Book } from '../../models/book.model';

@Component({
  imports: [],
  selector: 'app-book-card',
  styleUrl: './book-card.component.css',
  templateUrl: './book-card.component.html',
})
export class BookCard {
  @Input({ required: true }) book!: Book;
  @Input() disabled = false;
  @Output() edit = new EventEmitter<Book>();
  @Output() remove = new EventEmitter<Book>();
}
