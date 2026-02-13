import { Helmet } from "react-helmet-async";

export default function Seo({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <Helmet>
      <title>{title}</title>
      {description ? <meta name="description" content={description} /> : null}
      <meta name="theme-color" content="#060912" />
    </Helmet>
  );
}
