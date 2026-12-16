const files = import.meta.glob("../../assets/images/*.{webp,jpg}", {
  eager: true,
  query: "?url",
  import: "default"
});

function url(name) {
  return files[`../../assets/images/${name}`] || "";
}

export function coverImage(slug) {
  return {
    srcset: `${url(`${slug}-480.webp`)} 480w, ${url(`${slug}-960.webp`)} 960w`,
    src: url(`${slug}-960.jpg`)
  };
}

export function fillPicture(picture, slug, alt) {
  const image = coverImage(slug);
  const source = picture.querySelector("source");
  const img = picture.querySelector("img");
  if (source) {
    source.srcset = image.srcset;
  }
  if (img) {
    img.src = image.src;
    img.alt = alt;
  }
}
