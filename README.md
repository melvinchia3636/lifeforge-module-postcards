<div align="center">
  <img src="https://api.iconify.design/tabler/mail.svg?color=%23A9D066" alt="Postcards icon" width="80" height="80" />
  <h1>Postcards</h1>
  <p><strong>A gallery of the postcards you've collected.</strong></p>
  <p>
    <img alt="Category: Collectibles" src="https://img.shields.io/badge/CATEGORY-COLLECTIBLES-A9D066?style=for-the-badge&labelColor=181818" />
    <img alt="4 languages supported" src="https://img.shields.io/badge/I18N-4%20LANGUAGES-A9D066?style=for-the-badge&labelColor=181818" />
  </p>
  <p>
    <a href="#highlights">Highlights</a> &nbsp;·&nbsp;
    <a href="#features">Features</a> &nbsp;·&nbsp;
    <a href="#screenshots">Screenshots</a> &nbsp;·&nbsp;
    <a href="#good-to-know">Good to know</a>
  </p>
</div>

<div align="center">
  <img src="screenshots/gallery.png" alt="Postcards gallery view showing a collection of illustrated Malaysian postcards with filters in the sidebar" width="100%" />
</div>

## Highlights

### 🖼️ Two ways to browse

Flip between a detailed grid and a photo-album gallery, with front images displayed at their natural aspect ratio and metadata a click away.

### 🔎 Find any postcard

Search by place, topic, or date, and narrow the collection by size, material, or acquisition method with live counts in the sidebar.

### 🗺️ Remember the story

Record where a postcard is from or what it is about, where you picked it up, how you got it, when, and what it cost — with both front and back images.

### 🔑 Ingest from anywhere

Generate an ingest token and create postcards from other apps or scripts by posting details and both images to the multipart ingest endpoint.

## Features

### Collection & browsing

- Add postcards with front and back images (JPEG, PNG, and WebP supported).
- Grid view shows each postcard's front image, size, material, acquired date, acquisition method, and price.
- Photo-album gallery view lays front images out in responsive rows and loads more as you scroll.
- Switch between Grid and Gallery views.
- Sidebar totals for all postcards, each size (5", 6", and 7"), material (paper, metal, and wood), and acquisition method (bought, free, and gifted).
- Filter by size, material, and acquisition method using the sidebar or filter chips.
- Search across the represented location or topic, acquisition place and address, and acquired date.
- Paginate through grid results, with grid and gallery view preferences kept in the URL.
- Edit or delete any postcard; deleting a postcard also removes both of its images.

### Postcard details

- Upload front and back images for every postcard.
- Choose whether a postcard represents a location (with a location picker) or a topic.
- Add an optional place of acquisition with address and coordinates.
- Track the acquisition method: Bought, Free, or Gifted.
- Record the date acquired and, for bought postcards, the price and three-letter currency code.
- Open any postcard to view both sides in a detail modal with zoomable images and full metadata.
- Prices are formatted with currency symbols using your browser's locale conventions.

### Ingest token & automation

- Generate an ingest token from the Ingest Token dialog.
- The raw token is shown once with a copy button; afterwards only its last four characters are displayed.
- Rotate the token with a confirmation step; generating a new token immediately invalidates the old one.
- Create postcards from other apps or scripts with `POST /postcards/entries/ingest`: send the token, postcard details, and both images as multipart form data.
- Optional price and three-letter currency code fields are supported on ingest.

### Localization

Fully translated into:

- 🇬🇧 English
- 🇲🇾 Bahasa Malaysia
- 🇨🇳 简体中文 (Simplified Chinese)
- 🇹🇼 繁體中文 (Traditional Chinese)

## Screenshots

<p align="center">
  <img src="screenshots/grid.png" alt="Postcards grid view showing postcard cards with size, material, acquired date, acquisition method, and price" width="100%" />
  <br />
  <sub><strong>Grid view</strong> — detailed cards for every postcard</sub>
</p>

<p align="center">
  <img src="screenshots/detail.png" alt="Postcard Details modal showing the front and back of a postcard along with its size, material, topic, date acquired, place of acquisition, acquisition method, and price" width="100%" />
  <br />
  <sub><strong>Postcard details</strong> — front, back, and full acquisition details</sub>
</p>

<p align="center">
  <img src="screenshots/new-postcard.png" alt="Add Postcard modal with front and back image uploads, size, material, location, acquisition method, date acquired, price, and currency fields" width="100%" />
  <br />
  <sub><strong>Add a postcard</strong> — front and back uploads, location, acquisition, and price</sub>
</p>

<p align="center">
  <img src="screenshots/ingest-token.png" alt="Ingest Token dialog explaining the multipart ingest endpoint and showing a masked token with a Rotate Token button" width="100%" />
  <br />
  <sub><strong>Ingest token</strong> — generate, rotate, and copy a token for external apps</sub>
</p>

## Good to know

- **No external API keys required.** Everything runs inside your LifeForge instance.
- **Images stored with LifeForge.** Front and back images use your LifeForge file storage, with 400 px-wide thumbnails generated for browsing.
- **Location or topic, not both.** A postcard represents either a place or a topic.
- **Price tracking is for bought postcards.** Price and currency are required when the acquisition method is Bought and hidden for Free and Gifted.
- **Ingest tokens are shown once.** Only the last four characters are kept for display, while the token itself is stored as a SHA-256 hash. Rotating a token invalidates the previous one.

## Links

- [LifeForge](https://github.com/LifeForge-app/lifeforge)
- [Documentation](https://docs.lifeforge.dev)
- [Module repository](https://github.com/melvinchia3636/lifeforge-module-postcards)

<div align="center">
  <sub>Part of the LifeForge module collection.</sub>
</div>
