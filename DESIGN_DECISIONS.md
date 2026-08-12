# Upfront design and architecture decisions

## Decisions made

### Visual direction

The album is a restrained continuation of the wedding site rather than a separate gallery theme.

- Primary colors: powder blue `#9CB8E4` and blush pink `#F5C0BD`.
- Neutrals: warm white `#FFFEFD` and near-black `#171717`.
- Typography: the exported Callem Script, Augustea, and Forum faces are self-hosted.
- The floral crest is used as a bookplate, not a repeated background pattern.
- Photographs remain mostly uncropped in the gallery; visual drama comes from scale and pacing rather than heavy UI.

### Information architecture

Use two levels:

1. Curated collections: Details, Getting Ready, Ceremony, Portraits, Reception, and Exit.
   Portraits contains three mutually exclusive subsets: Family, Wedding Party, and Us.
2. An All Photographs view for guests who want the complete archive.

This lets the first visit feel like a designed album without hiding any of the photographer’s delivery.

### Application framework

Use Next.js App Router with TypeScript. Most album pages should render on the server; the lightbox and filters are the only client-side islands. The framework’s responsive image component provides lazy loading, modern formats, and stable image dimensions.

### Image storage and delivery

Recommended production default: Cloudflare R2 for originals plus Cloudflare Image Transformations for responsive delivery.

- Keep original files out of git and out of the application deployment.
- Upload once with stable, opaque IDs.
- Generate a manifest with width, height, capture time, collection tags, alt text, and optional blur placeholder.
- Render only a page or batch at a time; never place 1,000 full-resolution requests in one document.
- Use a small fixed set of display widths so transformation counts stay predictable.
- Keep the image URL builder behind one adapter so storage can change without rewriting gallery components.

### Performance budget

- Hero: one eagerly loaded responsive image.
- Gallery: lazy-load every non-hero image.
- Initial page: 24–36 thumbnails, then cursor-based loading.
- Thumbnail quality: approximately 75–82; full-screen viewer: approximately 85–90.
- Original download is a separate action and never the default viewer source.

### Accessibility

- Every photograph receives meaningful alt text or an explicit empty alt when it is purely repetitive.
- The lightbox supports Escape, Left Arrow, and Right Arrow.
- Controls remain real buttons with visible focus states.
- Motion respects `prefers-reduced-motion`.

## Decisions still needed

### Privacy model

Recommended: a guest-only album protected by one shared passphrase, with originals stored privately. An unlisted URL is easier but is not actual access control; a fully public album is simplest but makes indexing and resharing possible.

### Download policy

Individual full-resolution downloads are enabled from the lightbox. Originals remain private and are streamed through a validated server route with resumable byte-range support. Large ZIP generation remains out of scope and should be asynchronous if added later.

### Guest contributions

Keep guest uploads out of the first release. If added later, place them in a separate moderated collection so photographer originals remain authoritative and easy to browse.

## Import pipeline status

Completed for the 212-photo preview delivery:

1. Read JPEG dimensions and capture times from the eight local album folders.
2. Preserve photographer filenames and use their stems as stable public IDs.
3. Upload previews to normalized private R2 prefixes.
4. Generate and validate the typed album manifest.
5. Serve display images through an R2 adapter and expose the untouched stored JPEG through an explicit download endpoint.

Still needed for the photographer-original delivery:

1. Upload originals under corresponding `wedding-2026/originals/` prefixes.
2. Add original keys and download names to the private server manifest.
3. Review image-specific alt text; generated collection-level text is currently a placeholder.
4. Add the shared-passphrase authorization layer before public deployment.
