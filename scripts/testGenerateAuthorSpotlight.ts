import { generateAuthorSpotlight } from "../services/authorDiscovery";

async function testGenerateAuthorSpotlight() {
  console.log("GENERATING AUTHOR SPOTLIGHT...\n");

  const selectedGenres = [
    "fantasy",
    "mystery",
    "romance",
  ];

  const favoriteAuthors = [
    {
      authorKey: "OL23919A",
      name: "J.K. Rowling",
    },
    {
      authorKey: "OL23919A",
      name: "J.K. Rowling",
    },
  ];

  const recommendedInterests = {
    genres: ["fantasy", "mystery"],
    themes: ["magic", "friendship"],
  };

  const previousNewAuthorKeys: string[] = [];

  const date = new Date().toISOString().split("T")[0];

  try {
    const result = await generateAuthorSpotlight(
      selectedGenres,
      favoriteAuthors,
      recommendedInterests,
      previousNewAuthorKeys,
      date,
    );

    console.log("\nAUTHOR SPOTLIGHT RESULT:");
    console.dir(result, { depth: null });

    console.log("\nVALIDATION:");

    console.log("Date exists:", Boolean(result.date));

    console.log(
      "Author count:",
      result.authors.length,
    );

    console.log(
      "All authors have names:",
      result.authors.every((author) => Boolean(author.name)),
    );

    console.log(
      "All authors have recommendation reasons:",
      result.authors.every((author) =>
        Boolean(author.recommendationReason),
      ),
    );

    console.log(
      "No duplicate authors:",
      new Set(
        result.authors.map((author) =>
          author.authorKey.toLowerCase(),
        ),
      ).size === result.authors.length,
    );
  } catch (error) {
    console.error("AUTHOR SPOTLIGHT TEST FAILED:", error);
  }
}

testGenerateAuthorSpotlight();