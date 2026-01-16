/**
 * Given that the collection schemas in the schema folder are correctly defined, this file connects to the MongoDB Atlas database, removes existing data from * * the Category, Book, and Author collections, and populates them with data from the data folder.
 */
require("dotenv").config();
const allBooks = require("../data/combine");
const { dbconnect } = require("./dbconnect");

async function main() {
  try {
    await dbconnect(process.env.MONGODB_CONNECTION_STRING);

    const { Category } = require("../schema/categorySchema");
    const { Book } = require("../schema/bookSchema");
    const { Author } = require("../schema/authorSchema");

    // Drop collections if they exist
    for (const model of [Book, Category, Author]) {
      try {
        await model.collection.drop();
        console.log(`${model.modelName} collection dropped.`);
      } catch (err) {
        if (err.code === 26) {
          // NamespaceNotFound, collection does not exist
          console.log(
            `${model.modelName} collection does not exist, skipping drop.`
          );
        } else {
          throw err;
        }
      }
    }

    // 1. Preload all authors and categories
    const existingAuthors = await Author.find({});
    const existingCategories = await Category.find({});
    const authorMap = new Map(existingAuthors.map((a) => [a.name, a]));
    const categoryMap = new Map(existingCategories.map((c) => [c.name, c]));

    // 2. Find missing authors and categories
    const newAuthors = [];
    const newCategories = [];
    for (const book of allBooks) {
      if (!authorMap.has(book.author)) {
        authorMap.set(book.author, { name: book.author });
        newAuthors.push({ name: book.author });
      }
      if (!categoryMap.has(book.category)) {
        categoryMap.set(book.category, { name: book.category });
        newCategories.push({ name: book.category });
      }
    }

    // 3. Bulk insert new authors and categories
    let insertedAuthors = [];
    let insertedCategories = [];
    if (newAuthors.length > 0) {
      insertedAuthors = await Author.insertMany(newAuthors);
      for (const a of insertedAuthors) {
        authorMap.set(a.name, a);
      }
    }
    if (newCategories.length > 0) {
      insertedCategories = await Category.insertMany(newCategories);
      for (const c of insertedCategories) {
        categoryMap.set(c.name, c);
      }
    }

    // 4. Prepare all books for bulk insert
    const booksToInsert = allBooks.map((book) => {
      const author = authorMap.get(book.author);
      const category = categoryMap.get(book.category);
      return {
        ...book,
        author: author._id,
        category: category._id,
      };
    });

    // 5. Bulk insert books
    const insertedBooks = await Book.insertMany(booksToInsert);
    insertedBooks.forEach((b) => console.log(`${b.title} is saved!`));

    console.log("Database seeding completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Error during database seeding:", error);
    process.exit(1);
  }
}

main();
