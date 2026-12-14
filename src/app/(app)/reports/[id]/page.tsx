import ReportPreviewClient from "./ReportPreviewClient";

export function generateStaticParams() {
  return [{ id: "_" }];
}

export default function Page() {
  return <ReportPreviewClient />;
}
