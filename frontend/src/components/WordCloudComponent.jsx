import React from "react";
import WordCloud from "react-d3-cloud";

export default function WordCloudComponent({ reviews = [] }) {
  const normalizeText = (r) =>
    r.review_text || r.review || r.text || "";

  const wordCounts = reviews
    .map((r) => normalizeText(r))
    .join(" ")
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .reduce((acc, word) => {
      const lower = word.toLowerCase();
      acc[lower] = (acc[lower] || 0) + 1;
      return acc;
    }, {});

  let data = Object.keys(wordCounts).map((word) => ({
    text: word,
    value: wordCounts[word],
  }));

  if (data.length === 0) {
    data = [
      { text: "mock", value: 10 },
      { text: "review", value: 8 },
      { text: "example", value: 6 },
      { text: "testing", value: 5 },
      { text: "fallback", value: 4 },
    ];
  }

  return (
    <WordCloud
      data={data}
      width={800}
      height={400}
      font="Arial"
      fontWeight="bold"
      fontSize={(word) => Math.log2(word.value + 1) * 35}
      spiral="rectangular"
      rotate={0}
      padding={3}
    />
  );
}
