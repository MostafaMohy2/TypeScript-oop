interface library {
  readonly id: number;
  title: string;
  describe(): string;
}

export class Book implements library {
  private static nextId = 1;

  readonly id: number;
  private _year: number;
  private _isBorrowed = false;

  constructor(
    public title: string,
    public readonly author: string,
    year: number,
    public readonly isbn?: string,
  ) {
    this.id = Book.nextId++;
    this._year = Book.setYear(year);
  }

  private static setYear(year: number): number {
    const current = new Date().getFullYear();
    if (!Number.isInteger(year) || year < 1450 || year > current) {
      throw new Error(
        `Invalid year ${year}: must be between 1450 and ${current}`,
      );
    }
    return year;
  }

  get year(): number {
    return this._year;
  }

  set year(year: number) {
    this._year = Book.setYear(year);
  }

  get isAvailable(): boolean {
    return !this._isBorrowed;
  }

  markBorrowed(): void {
    if (this._isBorrowed) {
      throw new Error(`"${this.title}" is already borrowed`);
    }
    this._isBorrowed = true;
  }

  markReturned(): void {
    if (!this._isBorrowed) {
      throw new Error(`"${this.title}" is not borrowed`);
    }
    this._isBorrowed = false;
  }

  describe(): string {
    const status = this.isAvailable ? "available" : "borrowed";
    return `#${this.id} ${this.title} by ${this.author} (${this._year}) - ${status}`;
  }

  static getTotalBooks(): number {
    return Book.nextId - 1;
  }
}

export class Member {
  static readonly MAX_BOOKS = 3;

  private borrowed: Book[] = [];

  constructor(
    public readonly memberId: number,
    public readonly name: string,
  ) {}

  get borrowedCount(): number {
    return this.borrowed.length;
  }

  hasBook(bookId: number): boolean {
    return this.borrowed.some((b) => b.id === bookId);
  }

  borrow(book: Book): void {
    if (this.borrowed.length >= Member.MAX_BOOKS) {
      throw new Error(
        `${this.name} cannot borrow more than ${Member.MAX_BOOKS} books`,
      );
    }
    book.markBorrowed(); // throws if unavailable; nothing is pushed in that case
    this.borrowed.push(book);
  }

  giveBack(bookId: number): Book {
    const book = this.borrowed.find((b) => b.id === bookId);
    if (!book) {
      throw new Error(`${this.name} has not borrowed book #${bookId}`);
    }
    book.markReturned();
    this.borrowed = this.borrowed.filter((b) => b.id !== bookId);
    return book;
  }
}

export class Library {
  private books: Book[] = [];
  private members: Member[] = [];

  addBook(book: Book): void {
    this.books.push(book);
  }

  addMember(member: Member): void {
    if (this.members.some((m) => m.memberId === member.memberId)) {
      throw new Error(`Member id ${member.memberId} already exists`);
    }
    this.members.push(member);
  }

  private findMember(memberId: number): Member {
    const member = this.members.find((m) => m.memberId === memberId);
    if (!member) throw new Error(`Member #${memberId} not found`);
    return member;
  }

  private findBook(bookId: number): Book {
    const book = this.books.find((b) => b.id === bookId);
    if (!book) throw new Error(`Book #${bookId} not found`);
    return book;
  }

  borrowBook(memberId: number, bookId: number): Book {
    const book = this.findBook(bookId);
    this.findMember(memberId).borrow(book);
    return book;
  }

  returnBook(memberId: number, bookId: number): void {
    this.findBook(bookId); // fail clearly if the book isn't in this library
    this.findMember(memberId).giveBack(bookId);
  }

  listAvailable(): Book[] {
    return this.books.filter((b) => b.isAvailable);
  }
}
