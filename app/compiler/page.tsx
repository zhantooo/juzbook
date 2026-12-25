import type { Metadata } from "next";
import { CompilerPage } from "@/components/practice/compiler-page";

export const metadata: Metadata = {
  title: "Онлайн компилятор | JUZBOOK",
  description: "Python, HTML, CSS, JavaScript, PHP және SQL кодын браузерде жазып, бірден іске қос."
};

export default function Page() {
  return <CompilerPage />;
}
