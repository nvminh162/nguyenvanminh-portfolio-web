"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import planet404 from "@/../public/assets/lottie/404.json";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-xl sm:max-w-2xl">
        <Lottie animationData={planet404} loop autoplay />
      </div>
      <p className="mt-6 text-center text-base sm:text-lg text-muted-foreground max-w-xl">
        You found the secret level where even the 404 aliens got lost. Let&rsquo;s beam you back home.
      </p>
      <Button asChild size="lg" className="mt-6 px-6">
        <Link href="/">Take me home</Link>
      </Button>
    </div>
  );
};

export default NotFoundPage;
