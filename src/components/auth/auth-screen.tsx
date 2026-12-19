import Image from "next/image";
import Link from "next/link";

import { CherriesIcon } from "@/components/brand-icons";
import { LanguageSwitcher } from "@/components/language-switcher";
import { siteConfig } from "@/config/site";

type AuthScreenProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-heading text-2xl text-primary">
            <CherriesIcon className="size-9" />
            {siteConfig.name}
          </Link>
          <LanguageSwitcher className="bg-muted" />
        </div>
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="font-heading text-4xl text-balance">{title}</h1>
          {subtitle ? <p className="mt-2 text-muted-foreground">{subtitle}</p> : null}
          <div className="mt-8">{children}</div>
          {footer ? <p className="mt-6 text-sm text-muted-foreground">{footer}</p> : null}
        </div>
      </div>
      <div className="hidden items-center justify-center overflow-hidden bg-brand lg:flex">
        <Image
          src="/brand/glaze.webp"
          alt=""
          width={1024}
          height={1280}
          sizes="34rem"
          className="tilt-in w-[68%] max-w-[34rem]"
        />
      </div>
    </div>
  );
}
