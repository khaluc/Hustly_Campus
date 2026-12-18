import "./fonts";
import "./globals.css";
export const metadata = {
  title: "Hustly Campus · Từ giảng đường, vươn ra thế giới",
  description:
    "Khám phá workshop, gặp mentor và cùng xây dựng dự án tại campus của bạn.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
