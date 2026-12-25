function PageHero({ eyebrow, title, text, image }) {
  return (
    <section className="page-hero">
      <div className="container page-hero-grid">
        <div>
          <span>{eyebrow}</span>
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
        {image && <img src={image} alt="" />}
      </div>
    </section>
  );
}

export default PageHero;
