require('dotenv').config();
const axios = require('axios');

async function fetchLatestArticle() {
  const res = await axios.get(`${process.env.LARAVEL_API_BASE}/articles`);
  return res.data[0]; // latest article
}

function getReferenceArticles() {
  return [
    {
      title: "Reference Article 1",
      content: "This is reference article content explaining a similar topic with better structure."
    },
    {
      title: "Reference Article 2",
      content: "Another reference article that ranks well and uses clear formatting."
    }
  ];
}
async function rewriteArticle(originalArticle, referenceArticles) {
  /*
    In a real system, this function would call an LLM API
    like OpenAI / Gemini / Claude.
    
    For this assignment, we mock the rewritten content
    to demonstrate the full pipeline.
  */

  const rewrittenContent = `
${originalArticle.content}

--- Improved Version ---

This article has been enhanced using AI.
The structure is clearer, formatting is improved,
and the tone is inspired by top-ranking reference articles.

Key Improvements:
- Better readability
- Clear sections
- Professional tone

References:
${referenceArticles.map((r, i) => `${i + 1}. ${r.title}`).join("\n")}
`;

  return {
    title: originalArticle.title + " (Updated)",
    content: rewrittenContent
  };
}
async function saveUpdatedArticle(updatedArticle, referenceArticles) {
  await axios.post(`${process.env.LARAVEL_API_BASE}/articles`, {
    title: updatedArticle.title,
    content: updatedArticle.content,
    type: "updated",
    references: JSON.stringify(referenceArticles.map(r => r.title))
  });
}

async function main() {
  try {
    console.log("Fetching latest article...");
    const originalArticle = await fetchLatestArticle();

    console.log("Fetching reference articles...");
    const referenceArticles = getReferenceArticles();

    console.log("Rewriting article using LLM (mock)...");
    const updatedArticle = await rewriteArticle(
      originalArticle,
      referenceArticles
    );

    console.log("Saving updated article...");
    await saveUpdatedArticle(updatedArticle, referenceArticles);

    console.log("✅ Updated article published successfully!");
  } catch (error) {
    console.error("❌ Error in Phase-2 pipeline:", error.message);
  }
}

main();
