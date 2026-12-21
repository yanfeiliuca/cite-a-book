import {empty} from './citations'
// Hardcover records from the MIT Press format lists, not the e-book ISBNs.
const book={...empty,title:'Introduction to Algorithms',author:'Thomas H. Cormen; Charles E. Leiserson; Ronald L. Rivest; Clifford Stein',publisher:'The MIT Press'}
export const editions = [
 {...book,isbn:'9780262033848', edition:'3', year:'2009', url:'https://mitpress.mit.edu/books/introduction-algorithms-third-edition'},
 {...book,isbn:'9780262046305', edition:'4', year:'2022', url:'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms-fourth-edition'}
]
