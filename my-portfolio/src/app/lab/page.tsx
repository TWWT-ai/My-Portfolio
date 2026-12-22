/** /lab: demos that run entirely in the visitor's browser. */

import Link from "next/link";
import GestureDemo from "@/components/gesture_demo";
import { FloatingSprites } from "@/components/pixel_sprites";
import WhilePlayground from "@/components/while_playground";

export const metadata = {
  title: "Lab — Temuulen Wang",
  description: "Try a hand-gesture network and a small programming language in your browser.",
};

export default function LabPage() {
  return (
    <main className="page">
      <FloatingSprites set="lab" />

      <div className="page-head">
        <span className="page-eyebrow">03 — Lab</span>
        <h1 className="page-title">Lab</h1>
        <p className="page-lede">Two things I built that you can use right here.</p>
      </div>

      <GestureDemo />
      <p className="lab-note">
        The network was trained on pictures with real depth, which webcams cannot measure, so it is
        weaker here: about 68% right on 375 unseen test pictures. Hold one hand up, about an
        arm&apos;s length away.{" "}
        <Link href="/projects/rgb-d-gesture-recognition">Read the story</Link>
      </p>

      <WhilePlayground />
      <p className="lab-note">
        While is a tiny teaching language. Edit the program or its start values and it runs again
        straight away.
      </p>
    </main>
  );
}
