import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  href?: string | null;
  className?: string;
  priority?: boolean;
};

export function BrandLogo({
  href = "/",
  className = "",
  priority = false,
}: BrandLogoProps) {
  const img = (
    <Image
      src="/brand/logo-the-barber-hub.png"
      alt="The Barber Hub"
      width={440}
      height={176}
      priority={priority}
      sizes="(max-width: 640px) 168px, (max-width: 1024px) 200px, 220px"
      className={
        className ||
        "h-auto w-[168px] sm:w-[200px] lg:w-[220px]"
      }
    />
  );

  if (!href) return img;
  return (
    <Link href={href} className="inline-block shrink-0" aria-label="The Barber Hub">
      {img}
    </Link>
  );
}
