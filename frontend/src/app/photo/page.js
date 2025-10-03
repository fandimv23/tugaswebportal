"use client";
import Image from "next/image";
import Link from "next/link";

export default function PhotoFull() {
  return (
    <div className="min-h-screen flex flex-col items-center">
      <div className="w-full max-w-6xl p-6">
        <Link href="/" className="text-primary underline mb-4 inline-block">
          &larr; Kembali
        </Link>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="relative h-[70vh] w-full">
            <Image
              src="/background.png"
              alt="Full photo"
              fill
              style={{ objectFit: "contain" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
