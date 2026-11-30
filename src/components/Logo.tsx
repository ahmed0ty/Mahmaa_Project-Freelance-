import Link from "next/link";
import { Icon } from "./Icon";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="logo" aria-label="مهمة - الصفحة الرئيسية" style={light ? { color: "#fff" } : undefined}>
      <div className="mark">
        <Icon name="sparkle" size={22} />
      </div>
      <div>
        <b style={light ? { color: "#fff" } : undefined}>مهمة</b>
        <small>MAHAMA</small>
      </div>
    </Link>
  );
}
