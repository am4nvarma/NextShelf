import { getAuthorWorks } from "../services/bookApi";
import { selectFeaturedAuthorBook } from "../services/authorDiscovery";

async function testFeaturedAuthorBook() {
  try {
    const authorKey = "OL23919A"; // J.K. Rowling

    console.log("\nFETCHING AUTHOR WORKS...");

    const works = await getAuthorWorks(authorKey);

    console.log("Total works fetched:", works.entries.length);

    const featuredBook = selectFeaturedAuthorBook(works);

    console.log("\nFEATURED AUTHOR BOOK:");
    console.log(featuredBook);

    if (featuredBook) {
      console.log("\nTEST RESULT: PASSED");
    } else {
      console.log("\nTEST RESULT: No suitable book found");
    }
  } catch (error) {
    console.error("TEST FAILED:", error);
  }
}

testFeaturedAuthorBook();