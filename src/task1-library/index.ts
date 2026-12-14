import { Book, Member, Library } from "./library";

const library = new Library();

const cleanCode = new Book("Clean Code", "Robert Martin", 2008);
const books = [
  cleanCode,
  new Book("The Pragmatic Programmer", "Andrew Hunt", 1999),
  new Book("Refactoring", "Martin Fowler", 2018),
  new Book("Design Patterns", "Erich Gamma", 1994),
];
books.forEach((b) => library.addBook(b));

const ahmed = new Member(1, "Ahmed");
const sara = new Member(2, "Sara");
library.addMember(ahmed);
library.addMember(sara);

const run = (fn: () => void): void => {
  try {
    fn();
  } catch (e) {
    console.log(`Error: ${e instanceof Error ? e.message : String(e)}`);
  }
};

const borrow = (member: Member, bookId: number): void =>
  run(() => {
    const book = library.borrowBook(member.memberId, bookId);
    console.log(`${member.name} borrowed "${book.title}"`);
  });

console.log(cleanCode.describe());

borrow(ahmed, 1);
borrow(ahmed, 2);
borrow(ahmed, 3);
borrow(ahmed, 4);                  // 4th book -> error
run(() => library.returnBook(1, 2));
borrow(sara, 3);                   // already borrowed by Ahmed -> error
run(() => { cleanCode.year = 2999; }); // future year -> error
run(() => { new Book("Ancient", "Nobody", 1200); }); // too old -> error

console.log(`Available books: ${library.listAvailable().length}`);
console.log(`Total books created: ${Book.getTotalBooks()}`);