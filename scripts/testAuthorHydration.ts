// import { hydrateAuthorRecommendation } from "../services/authorDiscovery";
// import type { AuthorSpotlightSelection } from "../types/author";

// async function testAuthorHydration() {
//   const selection: AuthorSpotlightSelection = {
//     authorKey: "OL23919A",
//     name: "J.K. Rowling",
//     isFavorite: true,
//     score: 1,
//   };

//   try {
//     console.log("\nTEST 1: NORMAL HYDRATION");

//     const author = await hydrateAuthorRecommendation(
//       selection,
//       ["fantasy"],
//       ["magic", "adventure"],
//     );

//     console.log({
//       name: author.name,
//       hasBio: Boolean(author.bio),
//       hasPortrait: Boolean(author.photoUrl),
//       hasFeaturedBook: Boolean(author.featuredBook),
//     });

//     console.log("\nTEST 1 PASSED");
//   } catch (error) {
//     console.error("TEST 1 FAILED:", error);
//   }

//   try {
//     console.log("\nTEST 2: CANCELLATION");

//     const controller = new AbortController();
//     controller.abort();

//     await hydrateAuthorRecommendation(
//       selection,
//       ["fantasy"],
//       ["magic"],
//       controller.signal,
//     );

//     console.log("TEST 2 FAILED: Expected cancellation");
//   } catch (error) {
//     console.log("Cancellation handled:", error instanceof Error
//       ? error.message
//       : error);
//     console.log("TEST 2 PASSED");
//   }
// }

// testAuthorHydration();