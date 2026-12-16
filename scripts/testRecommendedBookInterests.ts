import { getPersonalizedBooksByGenres } from "../services/bookApi";
import { extractRecommendedBookInterests } from "../services/authorDiscovery";

async function testRecommendedBookInterests() {
  try {
    const selectedGenres = ["fantasy", "mystery", "romance"];

    console.log("Fetching recommended books...");

    const books = await getPersonalizedBooksByGenres(
      selectedGenres,
    );

    console.log("\nRECOMMENDED BOOKS:");

    console.table(
      books.map((book) => ({
        title: book.title,
        author: book.author_name?.[0] ?? "Unknown",
        subjectsFound: book.subject?.length ?? 0,
      })),
    );

    const interests = extractRecommendedBookInterests(books);

    console.log("\nEXTRACTED BOOK INTERESTS:");
    console.log(JSON.stringify(interests, null, 2));

    console.log("\nVALIDATION:");
    console.log("Books fetched:", books.length);
    console.log("Genres extracted:", interests.genres.length);
    console.log("Themes extracted:", interests.themes.length);
  } catch (error) {
    console.error("Test failed:", error);
  }
}

testRecommendedBookInterests();