# Rankle Search PageRank Demo

This is a Google-style school presentation website that demonstrates how PageRank works.

## What The Website Shows

- A search-engine homepage with a large logo and search bar.
- A search results page ranked by PageRank score.
- A directed graph where each circle is a web page and each arrow is a link.
- A live PageRank calculation table showing score changes across iterations.
- Controls for adding/removing links and changing the damping factor.
- An interactive simulation section where you can run PageRank one round at a time and show the JavaScript algorithm code.

## Presentation Script

PageRank measures how important a page is based on links. If many pages link to a page, its score increases. A link from an important page counts more than a link from a less important page.

The formula used is:

```text
PR(A) = (1 - d) / N + d * SUM(PR(T) / L(T))
```

`d` is the damping factor. `N` is the number of pages. `T` means pages linking to page `A`. `L(T)` is the number of outgoing links from page `T`.

Try adding a link from a high-ranked page to another page. The receiving page should move higher in the ranked search results after the PageRank iterations update.
