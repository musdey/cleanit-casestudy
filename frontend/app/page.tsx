import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <Image
          src="/cleanit-logo.png"
          alt="CleanIt Logo"
          width={200}
          height={200}
        />
      </div>
      <div className="flex gap-8 mt-16">
        <Link href="/customer">
          <div className="cursor-pointer hover:opacity-80 transition-opacity">
            <Image
              src="/customer.png"
              alt="Customer"
              width={300}
              height={300}
              className="rounded-lg"
            />
            <h2 className="text-2xl font-bold text-center mt-4">Customer</h2>
          </div>
        </Link>
        <Link href="/orders">
          <div className="cursor-pointer hover:opacity-80 transition-opacity">
            <Image
              src="/orders.png"
              alt="Orders"
              width={300}
              height={300}
              className="rounded-lg"
            />
            <h2 className="text-2xl font-bold text-center mt-4">Orders</h2>
          </div>
        </Link>
      </div>
    </main>
  );
}
