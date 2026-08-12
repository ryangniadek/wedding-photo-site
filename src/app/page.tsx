import Image from "next/image";
import { AlbumBrowser } from "@/components/album-browser";
import { albumCollections, getWeddingAlbum } from "@/data/albums";
import { getWeddingPhoto, weddingGalleryPhotos, weddingPhotos } from "@/data/wedding-photos";
import Link from "next/link";

const romanNumerals = ["I", "II", "III", "IV", "V", "VI"];
const heroPhoto = getWeddingPhoto("gniadek-05408") || weddingPhotos[0];
const introPhoto = getWeddingPhoto("gniadek-06202") || weddingPhotos[0];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Elizabeth and Ryan photo album home">
          <Image src="/crest.jpg" alt="" width={68} height={72} priority />
        </a>
        <nav aria-label="Album navigation">
          <a href="#collections">Photographs</a>
          <a href="https://wedding.gniadek.net">Wedding site</a>
        </nav>
      </header>

      <section className="hero" id="top" aria-labelledby="album-title">
        <Image
          src={heroPhoto.src}
          alt="The courtyard and gardens outside the wedding reception"
          fill
          sizes="100vw"
          priority
          className="hero__image"
        />
        <div className="hero__wash" />
        <div className="hero__content">
          {/* <p className="eyebrow">The wedding album</p> */}
          {/* <h1 id="album-title"><span>Elizabeth</span><em>&amp;</em><span>Ryan</span></h1> */}
          <h1 id="album-title"><span>The Gniadeks</span></h1>
          <p className="hero__date">est. July 18, 2026</p>
        </div>
        <a className="hero__scroll" href="#collections">Enter the album <span aria-hidden="true">↓</span></a>
      </section>

      <section className="intro" id="collections" aria-labelledby="intro-title">
        <Image
          className="intro__photo"
          src={introPhoto.src}
          alt="Elizabeth and Ryan smiling together from their getaway car"
          width={introPhoto.width}
          height={introPhoto.height}
          sizes="(max-width: 800px) 70vw, 330px"
        />
        <div className="intro__copy">
          <p className="eyebrow">Our Favorite Day</p>
          <h2 id="intro-title">We loved celebrating with you,<br />our friends and family.</h2>
          <p>
            We are so grateful to be able to share these {weddingPhotos.length} photos from our wonderful photographer, <Link className="link" href="https://www.madisonpakephotography.com/">Madison Pake</Link>. Choose a chapter below, or wander through the complete preview from beginning to end. The full collection is coming soon.
          </p>
        </div>
      </section>

      <section className="collections" aria-label="Photo collections">
        {albumCollections.map((collection, index) => {
          const count = weddingPhotos.filter((photo) => collection.albumSlugs.includes(photo.album)).length;
          return (
            <article className="collection" key={collection.id}>
              <span className="collection__index">{romanNumerals[index]}</span>
              <div>
                <p className="eyebrow">{count} photographs</p>
                <h3>{collection.title}</h3>
                {collection.id === "portraits" && (
                  <p className="collection__children">
                    {collection.albumSlugs.map((slug, childIndex) => (
                      <span key={slug}>
                        {childIndex > 0 && <span aria-hidden="true"> · </span>}
                        <a href={`#${slug}`}>{getWeddingAlbum(slug)?.title}</a>
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <a href={`#${collection.id}`} aria-label={`View ${collection.title} photographs`}>View <span aria-hidden="true">→</span></a>
            </article>
          );
        })}
      </section>

      <AlbumBrowser photos={weddingGalleryPhotos} />

      <footer>
        <Image src="/crest.jpg" alt="" width={92} height={98} />
        <p className="footer__names">Elizabeth <span>&amp;</span> Ryan</p>
        <p className="footer__date">July 18, 2026</p>
        <a href="#top">Back to the beginning ↑</a>
      </footer>
    </main>
  );
}
