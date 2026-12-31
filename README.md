# Stripey Kitten

A lightweight, responsive blog inspired by the screenshot supplied for the project. It uses plain HTML, CSS, and JavaScript, so there is no build step and no package installation required. It is ready to publish with GitHub Pages.

## What's included

- `index.html` — homepage with a four-column desktop grid, up to nine newest posts per page, year filters, and Previous/Next pagination.
- `post.html` — individual post page; the header is shared visually with the homepage.
- `js/posts.js` — the post list and the place to add/edit your content.
- `js/app.js` — automatically builds the header years, sorts and filters posts, handles pagination, and renders post pages.
- `css/styles.css` — layout and responsive styling.
- `assets/images/<post-slug>/` — one directory of photos per post, named after the post's `slug`.

## Add or edit a post

Open `js/posts.js` and add an object to `window.BLOG_POSTS`. For example:

```js
{
  slug: "a-new-post",
  title: "A New Post",
  date: "2026-10-19",
  dateLabel: "Oct 19, 2026",
  image: "./assets/images/a-new-post/a-new-post.jpg",
  imageAlt: "A short description of the image",
  content: [
    "This is the first paragraph.",
    "This is the second paragraph."
  ]
}
```

Then follow these steps:

1. Create the directory `assets/images/<post-slug>/`, add the image file to it, and set the `image` path to match.
2. Give each post a unique `slug`; it is used in the post URL.
3. Set `date` in `YYYY-MM-DD` format. This date controls sorting and which year appears in the header.
4. Set `dateLabel` to the text readers should see below the title. It is optional, so it can be an empty string.
5. Write one paragraph per item in `content`.

For small photos, add `"imageSize": "small"` to the post's file in `posts/`. The post page then shows its photos 240px wide so they stay sharp; the homepage preview is unchanged.

Homepage previews always keep the photo's own proportions. Each post is placed under the shortest column, so the gaps between posts are equal and the rows do not line up. Optional `"imageWidth"` and `"imageHeight"` (the pixel size of the `image` file) keep the page from shifting while photos load.

To show a place in italics above the text, add `"location": "Sognefjord, Norsko"`.

To sign a post, add `"byline": "– napsala Moon Affair"`. It appears in italics below the post.

Posts are sorted newest-first. The homepage shows at most nine posts per page; Previous and Next appear when there are more than nine posts in the selected view. The year links are generated only for years represented in the post data, and selecting a year filters the homepage to posts from that year. The homepage without a year selected shows posts from the last two years, counted back from today; older posts stay reachable through the year links. To change the period, edit `HOME_YEARS` in `js/app.js`.

The first and third sample posts use illustrative sorting dates because dates were not visible for them in the screenshot. Replace these with the correct dates before publishing, or leave the date blank if the post should not be assigned a year.

## Currently reading and Recommended films

The two tabs in the header open `reading.html` and `films.html`. Their contents live in `lists/reading.json` and `lists/films.json`, and appear in the order written there. Only `title` is required:

```json
[
  {
    "title": "Title of the book or film",
    "by": "Author or director",
    "year": 1999,
    "note": "A sentence about it.",
    "link": "https://example.com"
  }
]
```

An empty list (`[]`) shows "Nothing here yet."

## Publish with GitHub Pages

1. Create a GitHub repository for the site.
2. Upload the contents of this folder to the repository's root (so `index.html` is at the root, not inside another nested folder).
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose the branch you want to publish (usually `main`) and the `/ (root)` folder, then save.
6. Wait for GitHub Pages to provide the site URL.

When you change posts or images, commit and push the changed files to the same branch. GitHub Pages will publish the update automatically.

## Preview locally

Because the site loads its post data from a local JavaScript file, you can simply open `index.html` in a browser. For the most consistent preview, you can also run a small local server from this folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
