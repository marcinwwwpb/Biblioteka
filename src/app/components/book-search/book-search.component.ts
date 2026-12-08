import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-book-search',
  templateUrl: './book-search.component.html',
})
export class BookSearch {
  @Input() search = '';
  @Output() searchChange = new EventEmitter<string>();

  onSearch(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}
