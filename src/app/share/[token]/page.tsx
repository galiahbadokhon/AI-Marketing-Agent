import SharedReportPageClient from "./SharedReportClient";

export function generateStaticParams() {
  return [{ token: "_" }];
}

export default function SharedReportPage() {
  return <SharedReportPageClient />;
}
