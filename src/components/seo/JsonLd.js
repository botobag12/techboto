/**
 * JsonLd — renders a JSON-LD structured-data script tag. `data` is a
 * plain JSON object (WebSite, BreadcrumbList, ItemList, …). Keep the
 * data free of user input; it is serialised verbatim.
 * @param {object} props
 * @param {object} props.data
 * @returns {import("react").ReactElement}
 */
export default function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
